import { Component, OnInit, OnDestroy, inject, signal, effect, Injector, ChangeDetectorRef, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameDef } from '../../models/game.types';
import { SensorService } from '../../services/sensor.service';
import { SocketService } from '../../services/socket.service';

@Component({
  selector: 'app-gyro-game',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gyro-game">
      <p class="game-instruction">{{ instruction() }}</p>
      <div class="gyro-field">
        <div class="pointer" [style.transform]="'rotate(' + pointerAngle() + 'deg)' translate(-50%, -50%)">{{ icon() }}</div>
        <div class="target" [style.left.%]="targetPos().x" [style.top.%]="targetPos().y">{{ targetIcon() }}</div>
      </div>
      <p class="angle">{{ pointerAngle().toFixed(0) }}° · meta {{ targetAngle().toFixed(0) }}°</p>
      <p class="tap-hint" [class.flash]="hitFlash()">¡Recogido! +{{ hitPoints() }}</p>
    </div>
  `,
  styles: [`
    .gyro-game {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.8rem;
      width: 100%;
    }
    .gyro-field {
      width: 260px;
      height: 260px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.06);
      border: 2px dashed var(--ice-blue);
      position: relative;
      overflow: hidden;
    }
    .pointer {
      position: absolute;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--gold-star);
      color: var(--deep-night);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.6rem;
      box-shadow: 0 4px 12px rgba(214, 40, 40, 0.35);
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%) rotate(0deg);
      transition: transform 0.08s ease;
      pointer-events: none;
    }
    .target {
      position: absolute;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 2px solid var(--ice-blue);
      background: rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.3rem;
    }
    .angle {
      font-size: 0.85rem;
      color: var(--ice-blue);
      font-family: monospace;
    }
    .tap-hint {
      margin: 0;
      font-size: 1rem;
      color: var(--gold-star);
      font-weight: 700;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .tap-hint.flash {
      opacity: 1;
      animation: tapFlash 0.6s ease-out;
    }
    @keyframes tapFlash {
      0% { transform: scale(1); opacity: 1; }
      100% { transform: scale(1.3); opacity: 0; }
    }
  `],
})
export class GyroGameComponent implements OnInit, OnDestroy {
  private sensor = inject(SensorService);
  private socket = inject(SocketService);
  private injector = inject(Injector);
  private cdr = inject(ChangeDetectorRef);

  game = input.required<GameDef>();
  teamId = input.required<string>();

  pointerAngle = signal(0);
  targetAngle = signal(0);
  targetPos = signal({ x: 50, y: 50 });
  hitFlash = signal(false);
  hitPoints = signal(10);

  icon = computed(() => {
    const g = this.game();
    return g.id === 'trineo-santa' ? '🛷' : g.id === 'baile-pendulum' ? '🤸‍♂️' : '🕐';
  });

  targetIcon = computed(() => {
    const g = this.game();
    if (g.id === 'trineo-santa') return '🎁';
    if (g.id === 'baile-pendulum') return '⭐';
    return '🎯';
  });

  instruction = computed(() => this.game().description || 'Inclina el móvil para apuntar al objetivo');

  private effectRef: ReturnType<typeof effect> | null = null;
  private subscribed = false;

  ngOnInit(): void {
    this.placeTarget();
    this.effectRef = effect(() => {
      // Reactiva cuando cambia el juego o equipo
      const g = this.game();
      if (!g.sensors.includes('gyroscope')) return;
      if (this.subscribed) return;
      this.subscribed = true;

      this.sensor.requestGyroscope();
      this.sensor.subscribeGyroscope((data: any) => {
        if (data.alpha !== undefined) {
          this.pointerAngle.set(data.alpha);
          this.checkHit(data.alpha);
        }
        this.socket.sendSensorData(this.teamId(), 'gyroscope', {
          alpha: data.alpha, beta: data.beta, gamma: data.gamma, acceleration: data.acceleration,
        });
      });
    }, { injector: this.injector });
  }

  private checkHit(angle: number): void {
    const diff = Math.abs(((angle - this.targetAngle() + 180) % 360) - 180);
    if (diff < 18) {
      this.hitFlash.set(true);
      setTimeout(() => this.hitFlash.set(false), 600);
      this.socket.sendScore(this.teamId(), 10);
      this.placeTarget();
    }
  }

  private placeTarget(): void {
    this.targetAngle.set(Math.random() * 360);
    this.targetPos.set({ x: 15 + Math.random() * 70, y: 20 + Math.random() * 60 });
  }

  ngOnDestroy(): void {
    this.effectRef?.destroy();
    if (this.subscribed) this.sensor.stopGyroscope();
  }
}
