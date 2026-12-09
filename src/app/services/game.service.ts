import { Injectable, inject, computed, signal, EffectRef } from '@angular/core';
import { GameDef, Team, GameState } from '../models/game.types';
import { DEFAULT_GAMES } from '../config/games.catalog';
import { GameLoaderService } from './game-loader.service';
import { SocketService } from './socket.service';

/**
 * Gestiona el estado global de la aplicación:
 * - Catálogo de juegos (por defecto + cargados dinámicamente)
 * - Estado de la partida
 * - Equipos
 */
@Injectable({ providedIn: 'root' })
export class GameService {
  private gameLoader = inject(GameLoaderService);
  private socket = inject(SocketService);

  // ── Estado ──
  private _games = signal<GameDef[]>(DEFAULT_GAMES);
  private _gameState = signal<GameState | null>(null);
  private _teams = signal<Team[]>([]);
  private _currentGame = signal<GameDef | null>(null);

  // ── Señales públicas ──
  games = this._games.asReadonly();
  gameState = this._gameState.asReadonly();
  teams = this._teams.asReadonly();
  currentGame = this._currentGame.asReadonly();

  /** ¿Hay un juego activo en curso? */
  isPlaying = computed(() => this._gameState()?.status === 'playing');

  /** ¿Estamos en lobby esperando? */
  isWaiting = computed(() => this._gameState()?.status === 'waiting');

  /** Ranking por puntuación (orden descendente) */
  ranking = computed(() =>
    [...this._teams()].sort((a, b) => b.score - a.score)
  );

  // ── Inicialización ──
  constructor() {
    this.setupSocketListeners();
    this.loadCustomGames();
    this.loadRemoteGames();
  }

  /**
   * Carga juegos personalizados desde localStorage y los añade al catálogo.
   */
  private loadCustomGames(): void {
    const custom = this.gameLoader.getStoredGames();
    if (custom.length > 0) {
      this._games.update((prev) => [...prev, ...custom]);
    }
    this.setupDevModeHotReload();
  }

  /** Carga todos los juegos publicados en el servidor (/games/catalog.json). */
  private loadRemoteGames(): void {
    this.gameLoader.loadAllGames().subscribe({
      next: (remote) => {
        const ids = new Set(this._games().map((g) => g.id));
        const added = remote.filter((g) => !ids.has(g.id));
        if (added.length > 0) {
          this._games.update((prev) => [...prev, ...added]);
        }
      },
      error: () => {
        // Si falla (offline / sin servidor), se quedan los DEFAULT_GAMES
      },
    });
  }

  /**
   * Modo desarrollo: hot-reload de juegos cuando cambian en localStorage
   */
  private devEffect: EffectRef | null = null;

  private setupDevModeHotReload(): void {
    window.addEventListener('navidad-games-updated', (e: Event) => {
      const customGames = (e as CustomEvent).detail as GameDef[];
      this._games.update((prev) => {
        // Filtrar juegos personalizados existentes y añadir nuevos
        const withoutCustom = prev.filter(g => !g.id.startsWith('dev-') && !g.source?.includes('custom'));
        return [...withoutCustom, ...customGames];
      });
    });
  }

  /**
   * Recargar juegos personalizados desde localStorage (modo dev)
   */
  reloadDevGames(): void {
    const custom = this.gameLoader.reloadDevGames();
    this._games.update((prev) => [...prev, ...custom]);
  }

  /**
   * Registra un nuevo juego en el catálogo.
   */
  registerGame(game: GameDef): void {
    this.gameLoader.registerGame(game);
    this._games.update((prev) => [...prev, game]);
  }

  /**
   * Busca un juego por ID.
   */
  getGameById(id: string): GameDef | undefined {
    return this._games().find((g) => g.id === id);
  }

  // ── Gestión de equipos ──
  addTeam(team: Team): void {
    this._teams.update((prev) => [...prev, team]);
  }

  removeTeam(teamId: string): void {
    this._teams.update((prev) => prev.filter((t) => t.id !== teamId));
  }

  updateTeamStatus(teamId: string, status: Team['status']): void {
    this._teams.update((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, status } : t))
    );
  }

  // ── Gestión de la partida ──
  selectGame(gameId: string): void {
    const game = this.getGameById(gameId);
    if (game) {
      this._currentGame.set(game);
      this.socket.selectGame(gameId);
    }
  }

  startGame(duration?: number): void {
    this._teams.update((prev) => prev.map((t) => ({ ...t, score: 0, status: 'playing' as const })));
    this.socket.startGame(duration);
  }

  stopGame(): void {
    this.socket.stopGame();
  }

  resetGame(): void {
    this._gameState.set(null);
    this._teams.update((prev) => prev.map((t) => ({ ...t, score: 0, status: 'waiting' as const })));
    this._currentGame.set(null);
    this.socket.resetGame();
  }

  // ── Listeners del socket ──
  private setupSocketListeners(): void {
    const syncCurrentGame = (state: any) => {
      const def = state?.gameDef;
      if (def?.id) { this._currentGame.set(def); return; }
      const id = state?.gameId || state?.id;
      if (id) {
        const found = this.getGameById(id);
        if (found) this._currentGame.set(found);
      }
    };

    this.socket.onGameState.subscribe((data: any) => {
      const state = data?.gameState ?? data;
      this._gameState.set(state);
      const teams = state?.teams ?? data?.teams;
      if (Array.isArray(teams)) this._teams.set(teams);
      syncCurrentGame(state);
    });

    this.socket.onTeamsUpdate.subscribe((data: any) => {
      const teams = Array.isArray(data) ? data : data?.teams;
      if (Array.isArray(teams)) this._teams.set(teams);
    });

    this.socket.onGameStart.subscribe((data: any) => {
      this._gameState.update(s => ({ ...(s || { gameId: data?.gameId || this._currentGame()?.id || null, timeLeft: data?.duration || 0, teams: this._teams() }), gameState: 'playing' as const, timeLeft: data?.duration ?? s?.timeLeft ?? 0 }));
      this._teams.update((prev) => prev.map((t) => ({ ...t, status: 'playing' as const })));
      syncCurrentGame({ gameId: data?.gameId, gameDef: data?.gameDef });
    });

    this.socket.onGameCountdown.subscribe((count: number) => {
      this._gameState.update(s => ({ ...(s || { gameId: this._currentGame()?.id || null, teams: this._teams() }), gameState: 'countdown' as const, timeLeft: count as any }));
      syncCurrentGame(this._gameState());
    });

    this.socket.onGameEnd.subscribe((data: any) => {
      const teams = Array.isArray(data) ? data : data?.teams;
      if (Array.isArray(teams)) this._teams.set(teams);
      this._gameState.update(s => ({ ...(s || { gameId: this._currentGame()?.id || null, timeLeft: 0, teams: this._teams() }), gameState: 'finished', timeLeft: 0 }));
      this._teams.update((prev) => prev.map((t) => ({ ...t, status: 'finished' as const })));
      syncCurrentGame(this._gameState());
    });
  }
}
