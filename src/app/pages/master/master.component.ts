import { Component, OnInit, OnDestroy, inject, computed, effect, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from '../../services/game.service';
import { SocketService } from '../../services/socket.service';
import { GameDef, Team, GameState } from '../../models/game.types';

const LAST_DURATION_STORAGE_KEY = 'xmasgames:last-duration';
let alertPlayed = false;

@Component({
  selector: 'app-master',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [
    `
      .master {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: auto 1fr auto;
        gap: 1rem;
        padding: 1rem;
        min-height: 100vh;
        position: relative;
        z-index: 1;
      }

      .header {
        grid-column: 1 / -1;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;
      }

      .header h1 {
        font-size: 1.5rem;
        margin: 0;
      }

      .game-select {
        grid-column: 1 / 2;
        overflow-y: auto;
        max-height: 40vh;
        padding-right: 0.5rem;
      }

      .game-select::-webkit-scrollbar {
        width: 6px;
      }
      .game-select::-webkit-scrollbar-thumb {
        background: var(--ice-blue);
        border-radius: 3px;
      }

      .game-card {
        padding: 1rem;
        border-radius: 12px;
        border: 2px solid transparent;
        background: var(--panel-bg);
        margin-bottom: 0.5rem;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .game-card:hover { border-color: var(--ice-blue); }
      .game-card.selected { border-color: var(--gold-star); }

      .game-card h3 { margin: 0 0 0.3rem 0; }
      .game-card p { margin: 0; font-size: 0.85rem; color: var(--ice-blue); }

      .teams-panel {
        grid-column: 2 / 3;
        overflow-y: auto;
        max-height: 70vh;
        display: flex;
        flex-direction: column;
      }

      .teams-panel::-webkit-scrollbar {
        width: 6px;
      }
      .teams-panel::-webkit-scrollbar-thumb {
        background: var(--ice-blue);
        border-radius: 3px;
      }

      .team-item {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        padding: 0.8rem;
        border-radius: 10px;
        background: var(--panel-bg);
        margin-bottom: 0.5rem;
      }

      .team-rank {
        font-size: 1.2rem;
        font-weight: 700;
        min-width: 2rem;
      }

      .team-score {
        margin-left: auto;
        font-size: 1.3rem;
        font-weight: 700;
        color: var(--gold-star);
      }

      .controls {
        grid-column: 1 / -1;
        display: flex;
        gap: 1rem;
        justify-content: center;
        padding: 1rem 0;
      }

      .status-badge {
        display: inline-block;
        padding: 0.2rem 0.6rem;
        border-radius: 6px;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .status-badge.waiting { background: #4a4a4a; color: #ccc; }
      .status-badge.playing { background: #2e8b57; color: #fff; }
      .status-badge.finished { background: #d62828; color: #fff; }

      .connection-status {
        position: fixed;
        top: 0.5rem;
        right: 0.5rem;
        padding: 0.3rem 0.8rem;
        border-radius: 8px;
        font-size: 0.8rem;
        z-index: 100;
      }

      .connection-status.online { background: #2e8b57; }
      .connection-status.offline { background: #d62828; }

      .game-duration {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.5rem;
      }

      .timer-display {
        font-size: 2rem;
        font-weight: 700;
        color: var(--gold-star);
        transition: all 0.3s ease;
      }

      .timer-display.warning {
        color: #ff6b35;
        animation: pulse 1s infinite;
      }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
    `,
  ],
  template: `
    <div class="connection-status" [class.online]="connected()" [class.offline]="!connected()">
      {{ connected() ? '● Online' : '● Offline' }}
    </div>

    <div class="master">
      <div class="header">
        <h1>🖥️ Panel de Control</h1>
        <div>
          <span class="status-badge" [class]="gameService.gameState()?.gameState || gameService.gameState()?.status || 'waiting'">
            {{ gameStateText() }}
          </span>
          @if (gameState()?.gameState === 'countdown' || gameState()?.gameState === 'playing' || gameState()?.status === 'countdown' || gameState()?.status === 'playing') {
            <div class="game-duration">
              <span class="timer-display" [class.warning]="isLast10Seconds()">
                ⏱️ {{ timeRemaining() }}s
              </span>
            </div>
          }
        </div>
      </div>

      <div class="game-select panel">
        <h2>🎮 Juegos Disponibles</h2>
        <div class="game-duration">
          <label>Duración:
            <input type="number" [(ngModel)]="customDuration" min="10" max="300" value="60">
          </label>
        </div>
        @for (game of games(); track game.id) {
          <div
            class="game-card"
            [class.selected]="selectedGameId() === game.id"
            (click)="selectGame(game)"
          >
            <h3>{{ game.icon }} {{ game.name }}</h3>
            <p>{{ game.description }}</p>
            <small>Sensores: {{ game.sensors.join(', ') }} · {{ game.duration }}s</small>
          </div>
        }
      </div>

      <div class="teams-panel panel">
        <h2>Equipos</h2>
        <div style="display:flex; gap:8px; margin:8px 0 12px;">
          <input [(ngModel)]="newTeamName" placeholder="Nombre del equipo" style="flex:1; padding:8px; border-radius:8px; border:1px solid #ccc;" />
          <button class="btn" (click)="addTeam()">+ Agregar</button>
        </div>
        @for (team of ranking(); track team.id) {
          <div class="team-item">
            <span class="team-rank">#{{ $index + 1 }}</span>
            <span style="flex: 1;">
              {{ team.name }}
              <span class="status-badge" [class]="team.status">{{ statusText(team.status) }}</span>
              <div style="font-size:12px; opacity:.8; word-break:break-all;">{{ playerUrl(team.id) }}</div>
            </span>
            <span class="team-score">{{ team.score }} pts</span>
            <button class="btn btn--ghost" (click)="copyLink(team.id)">Copiar</button>
            <button class="btn btn--ghost" (click)="removeTeam(team.id)">Quitar</button>
          </div>
        } @empty {
          <p style="color: var(--ice-blue);">No hay equipos. Añade uno para compartir el enlace.</p>
        }
      </div>

      <div class="controls">
        <button class="btn btn--red" (click)="startGame()" [disabled]="!selectedGameId()">
          ▶ Iniciar Juego
        </button>
        <button class="btn" (click)="stopGame()" [disabled]="!gameService.isPlaying()">
          ⏹ Detener
        </button>
        <button class="btn btn--ghost" (click)="resetGame()">
          ↺ Reiniciar
        </button>
      </div>
    </div>
  `,
})
export class MasterComponent implements OnInit, OnDestroy {
  private gameService = inject(GameService);
  private socketService = inject(SocketService);
  private cdr = inject(ChangeDetectorRef);
  private audioCtx: AudioContext | null = null;
  customDuration = 60;
  newTeamName = '';

  // ── Estado ──
  games = this.gameService.games;
  connected = this.socketService.connectedSig;
  selectedGameId = computed(() => this.gameService.currentGame()?.id || '');

  // Temporizador visual mejorado
  gameState = computed(() => this.gameService.gameState());
  timeRemaining = computed(() => this.gameState()?.timeLeft ?? 0);
  isLast10Seconds = computed(() => this.timeRemaining() <= 10 && this.timeRemaining() > 0);

  // ── Computed ──
  ranking = this.gameService.ranking;

  constructor() {
    // Setup timer alert with effect
    effect(() => {
      const time = this.timeRemaining();
      if (time === 11 || time === 10 || time === 9) {
        this.playAlertSound();
      }
    });
  }

  ngOnInit(): void {
    this.socketService.connect('master');
    const mark = () => this.cdr.detectChanges();
    this.socketService.onGameState.subscribe(mark);
    this.socketService.onGameStart.subscribe(mark);
    this.socketService.onGameCountdown.subscribe(mark);
    this.socketService.onGameEnd.subscribe(mark);
    this.socketService.onTeamsUpdate.subscribe(mark);
    this.setupAudio();
  }

  ngOnDestroy(): void {
    if (this.audioCtx) {
      this.audioCtx.close();
    }
  }

  private async setupAudio(): Promise<void> {
    try {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch {
      this.audioCtx = null;
    }
  }

  private async playAlertSound(): Promise<void> {
    if (!this.audioCtx) return;
    try {
      const hasOscillator = typeof (this.audioCtx as any).createOscillator === 'function';
      const oscillator = hasOscillator
        ? (this.audioCtx as any).createOscillator()
        : null;
      if (!oscillator) return;

      const gainNode = this.audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);
      oscillator.type = 'beep' as const;
      oscillator.frequency.value = 880;
      gainNode.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.2);
      oscillator.start();
      oscillator.stop(this.audioCtx.currentTime + 0.2);
    } catch {
      // Silenciamente fallar si audio no disponible
    }
  }

  gameStateText(): string {
    const state: any = this.gameService.gameState();
    if (!state) return 'Sin partida';
    switch (state.gameState || state.status) {
      case 'waiting': return 'Esperando';
      case 'countdown': return 'Cuenta atrás';
      case 'playing': return 'En juego';
      case 'finished': return 'Finalizado';
      default: return 'Sin partida';
    }
  }

  statusText(status: Team['status']): string {
    const map: Record<string, string> = { waiting: 'Esperando', playing: 'Jugando', finished: 'Finalizado' };
    return map[status] || status;
  }

  selectGame(game: GameDef): void {
    this.gameService.selectGame(game.id);
  }

  startGame(): void {
    const duration = this.customDuration;
    this.gameService.startGame(duration);

    // Persistir duración
    try {
      sessionStorage.setItem(LAST_DURATION_STORAGE_KEY, duration.toString());
    } catch {
      // Ignorar errores de sessionStorage
    }
  }

  stopGame(): void {
    this.gameService.stopGame();
  }

  resetGame(): void {
    this.gameService.resetGame();
  }

  addTeam(): void {
    const name = (this.newTeamName || '').trim() || `Equipo ${this.gameService.teams().length + 1}`;
    this.socketService.addTeam(name);
    this.newTeamName = '';
  }

  removeTeam(id: string): void {
    this.socketService.removeTeam(id);
  }

  playerUrl(teamId: string): string {
    if (typeof window === 'undefined') return `/player/${teamId}`;
    return `${window.location.origin}/player/${teamId}`;
  }

  async copyLink(teamId: string): Promise<void> {
    const url = this.playerUrl(teamId);
    try { await navigator.clipboard.writeText(url); } catch {}
  }
}