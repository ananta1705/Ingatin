import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: DataSource,
          useValue: { isInitialized: true },
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return Indonesian greeting message', () => {
      expect(appController.getHello()).toBe('Ingatin API siap digunakan.');
    });
  });

  describe('health', () => {
    it('should return ok status and connected database state', () => {
      const result = appController.getHealth();
      expect(result.status).toBe('ok');
      expect(result.service).toBe('ingatin-backend');
      expect(result.database).toBe('connected');
      expect(typeof result.timestamp).toBe('string');
    });
  });
});
