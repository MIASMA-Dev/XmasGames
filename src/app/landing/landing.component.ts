import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';

interface Snowflake {
  element: HTMLSpanElement;
  x: number;
  y: number;
  size: number;
  speed: number;
  rotation: number;
  rotationSpeed: number;
}

const THEME_KEY = 'xmasgames-theme';
const AVAILABLE_GAMES = [
  { emoji: '🚀', name: 'Giro Rápido', sensor: 'gyroscope' },
  { emoji: '🐘', name: 'Cancán Elefantes', sensor: 'microphone' },
  { emoji: '📸', name: 'Captura Sorpresa', sensor: 'camera' },
  { emoji: '✨', name: 'Toca la Luz', sensor: 'touch' },
  { emoji: '👻', name: 'Filtra Fantasmas', sensor: 'camera' },
  { emoji: '🎵', name: 'Sonidos Navideños', sensor: 'microphone' },
  { emoji: '🍬', name: 'Obleas Volador', sensor: 'gyroscope' },
  { emoji: '⏱️', name: 'Reloj de Navidad', sensor: 'touch' },
  { emoji: '🎅', name: 'Papá Noél', sensor: 'camera' },
  { emoji: '🌟', name: 'Luces AR', sensor: 'camera' }
];

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="landing-container" #container>
      <!-- Theme toggle button -->
      <button class="theme-toggle" (click)="toggleTheme()" 
              [attr.aria-label]="'Cambiar a tema ' + (isDark ? 'claro' : 'oscuro')"
              [attr.title]="'Cambiar a tema ' + (isDark ? 'claro' : 'oscuro')">
        <span class="theme-icon" [class.day]="isDark">☀️</span>
        <span class="theme-icon" [class.night]="!isDark">🌙</span>
      </button>

      <div class="landing-content" role="main" aria-labelledby="landing-title">
        <h1 class="landing-title" id="landing-title">🎄 Navidad Juegos Multiequipo</h1>
        <p class="landing-subtitle">¡Juega y compite con tu equipo en esta Navidad!</p>
        
        <div class="games-preview" aria-label="Juegos disponibles">
          <h2>🎮 Juegos Disponibles ({{ games.length }})</h2>
          <div class="games-grid">
            <ng-container *ngFor="let game of games; let first = first">
              <div class="game-card" [attr.data-game-sensor]="game.sensors?.join(',') || 'touch'">
                <div class="game-icon" aria-hidden="true">{{ game.icon }}</div>
                <h3 class="game-name">{{ game.name }}</h3>
                <p class="game-sensor">{{ game.sensors?.length === 0 ? 'Touch' : game.sensors?.join(', ') || 'touch' }}</p>
              </div>
            </ng-container>
          </div>
        </div>
        
        <button class="btn btn--red" (click)="joinGame()" 
                aria-describedby="join-desc">
          <span>🎮 Comenzar</span>
        </button>
        <p id="join-desc" class="sr-only">Entrar a la sala de organización del juego</p>
        
        <div class="teams-section" aria-label="Estado de equipos">
          <h2>🏆 Equipos</h2>
          <div class="teams-grid">
            <div class="team-slot" data-team="rojas" [attr.aria-label]="'Equipo rojas - ' + scores['rojas'] + ' puntos'">
              <span class="team-name" aria-hidden="true">🔴 Rojas</span>
              <span class="team-score" aria-live="polite">{{ scores['rojas'] || 0 }}</span>
            </div>
            <div class="team-slot" data-team="azules" [attr.aria-label]="'Equipo azules - ' + scores['azules'] + ' puntos'">
              <span class="team-name" aria-hidden="true">🔵 Azules</span>
              <span class="team-score" aria-live="polite">{{ scores['azules'] || 0 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background: linear-gradient(180deg, #0b1220 0%, #14273f 55%, #1c3a52 100%);
      position: relative;
      z-index: 10;
      overflow: hidden;
    }
    
    .landing-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      position: relative;
      z-index: 2;
      gap: 2rem;
    }
    
    .theme-toggle {
      position: absolute;
      top: 1rem;
      right: 1rem;
      width: 48px;
      height: 48px;
      border: 2px solid var(--ice-blue);
      border-radius: 50%;
      background: var(--panel-bg);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      z-index: 100;
      padding: 0;
    }
    
    .theme-toggle:hover {
      transform: scale(1.1);
      background: var(--gold-star);
    }
    
    .theme-icon {
      font-size: 1.5rem;
      display: block;
    }
    
    html[data-theme="light"] .theme-toggle {
      color: var(--deep-night);
    }
    
    .theme-icon.night { display: none; }
    html[data-theme="light"] .theme-icon.day { display: none; }
    html[data-theme="light"] .theme-icon.night { display: block; }
    
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    
    .landing-content {
      text-align: center;
      max-width: 600px;
    }
    
    .landing-title {
      font-family: 'Press Start 2P', cursive;
      font-size: 2rem;
      background: linear-gradient(90deg, var(--gold-star), var(--red-candy), var(--ice-blue));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 1rem;
    }
    
    .landing-subtitle {
      font-size: 1.1rem;
      color: var(--ice-blue);
      margin-bottom: 2rem;
    }
    
    .games-preview {
      margin: 2rem 0;
    }
    
    .games-preview h2 {
      font-size: 1.3rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }
    
    .games-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 1rem;
      justify-content: center;
    }
    
    .game-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 1rem;
      text-align: center;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    
    .game-card:focus-within {
      outline: 2px solid var(--ice-blue);
      outline-offset: 2px;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }
    
    .game-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }
    
    .game-name {
      font-size: 0.85rem;
      margin: 0.5rem 0;
      color: var(--text-primary);
      font-weight: 600;
    }
    
    .game-sensor {
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin: 0;
    }
    
    .teams-section {
      margin-top: 2rem;
    }
    
    .teams-section h2 {
      font-size: 1.2rem;
      color: var(--text-primary);
      margin-bottom: 1rem;
    }
    
    .teams-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      max-width: 300px;
      margin: 0 auto;
    }
    
    .team-slot {
      background: var(--card-bg);
      border: 2px solid;
      border-radius: 12px;
      padding: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: transform 0.2s ease;
    }
    
    .team-slot:focus {
      outline: 2px solid var(--ice-blue);
      outline-offset: 2px;
      transform: scale(1.02);
    }
    
    .team-slot::before {
      content: '';
      width: 12px;
      height: 12px;
      border-radius: 50%;
      margin-right: 0.5rem;
    }
    
    .team-slot[data-team="rojas"]::before {
      background: var(--red-candy);
    }
    
    .team-slot[data-team="azules"]::before {
      background: var(--ice-blue);
    }
    
    .team-name {
      font-weight: 600;
      color: var(--text-primary);
    }
    
    .team-score {
      font-family: 'Press Start 2P', cursive;
      font-size: 0.9rem;
      background: linear-gradient(90deg, var(--gold-star), var(--red-candy));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  `]
})
export class LandingComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('container', { static: true }) container!: ElementRef<HTMLDivElement>;
  scores: { [key: string]: number } = {};
  games: any[] = [];
  isDark = true;
  private snowflakes: Snowflake[] = [];
  private animationFrame: number = 0;

  private router = inject(Router);
  private http = inject(HttpClient);

  ngOnInit() {
    // Initialize team scores
    this.scores = { rojas: 0, azules: 0 };
    
    // Load theme preference from localStorage
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) {
      this.isDark = savedTheme === 'dark';
      this.applyTheme();
    }
    
    // Load games from catalog
    this.http.get<any[]>('/games/catalog.json').subscribe({
      next: (games) => {
        this.games = games;
      },
      error: () => {
        console.error('No se pudo cargar el catálogo de juegos');
      }
    });
  }

  ngAfterViewInit() {
    this.createSnowfall();
    this.startSnowfall();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.animationFrame);
    this.snowflakes.forEach(sf => sf.element.remove());
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    localStorage.setItem(THEME_KEY, this.isDark ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme() {
    const html = document.documentElement;
    if (this.isDark) {
      html.setAttribute('data-theme', 'dark');
    } else {
      html.setAttribute('data-theme', 'light');
    }
  }

  joinGame() {
    this.router.navigate(['/master']);
  }

  private createSnowfall() {
    const container = this.container.nativeElement;
    const snowflakeCount = 50;
    
    for (let i = 0; i < snowflakeCount; i++) {
      const snowflake = document.createElement('span');
      snowflake.textContent = '❆';
      snowflake.style.position = 'absolute';
      snowflake.style.pointerEvents = 'none';
      snowflake.style.userSelect = 'none';
      snowflake.style.zIndex = '1';
      
      const size = Math.random() * 10 + 8;
      snowflake.style.fontSize = size + 'px';
      
      const x = Math.random() * 100;
      snowflake.style.left = x + '%';
      
      const y = -10 - Math.random() * 20;
      snowflake.style.top = y + 'vh';
      
      const speed = Math.random() * 2 + 1;
      const rotationSpeed = Math.random() * 0.5 - 0.25;
      
      container.appendChild(snowflake);
      
      this.snowflakes.push({
        element: snowflake,
        x,
        y,
        size,
        speed,
        rotation: 0,
        rotationSpeed,
      });
    }
  }

  private startSnowfall() {
    const animate = () => {
      this.snowflakes.forEach(sf => {
        sf.y += sf.speed;
        sf.rotation += sf.rotationSpeed;
        
        sf.element.style.transform = `translateY(${sf.y}vh) rotate(${sf.rotation}deg)`;
        sf.element.style.opacity = String(Math.max(0.3, 1 - sf.y / 100));
        
        if (sf.y > 110) {
          sf.y = -10;
          sf.x = Math.random() * 100;
          sf.element.style.left = sf.x + '%';
        }
      });
      
      this.animationFrame = requestAnimationFrame(animate);
    };
    
    animate();
  }
}