import { Test, TestingModule } from '@nestjs/testing';
import { BackupController } from './backup.controller';
import { BackupService } from './backup.service';

describe('BackupController', () => {
  let controller: BackupController;
  let service: BackupService;

  const mockBackupService = {
    createBackup: jest.fn(),
    findAll: jest.fn(),
    removeBackup: jest.fn(),
    restoreBackup: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BackupController],
      providers: [
        {
          provide: BackupService,
          useValue: mockBackupService,
        },
      ],
    }).compile();

    controller = module.get<BackupController>(BackupController);
    service = module.get<BackupService>(BackupService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call backupService.createBackup', async () => {
      mockBackupService.createBackup.mockResolvedValue({ filename: 'test.sql' });
      const result = await controller.create(1);
      expect(result).toEqual({ filename: 'test.sql' });
      expect(service.createBackup).toHaveBeenCalledWith(1);
    });
  });

  describe('findAll', () => {
    it('should call backupService.findAll', async () => {
      mockBackupService.findAll.mockResolvedValue([{ filename: 'test.sql' }]);
      const result = await controller.findAll();
      expect(result).toEqual([{ filename: 'test.sql' }]);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should call backupService.removeBackup', async () => {
      mockBackupService.removeBackup.mockResolvedValue({ success: true });
      const result = await controller.remove('test.sql');
      expect(result).toEqual({ success: true });
      expect(service.removeBackup).toHaveBeenCalledWith('test.sql');
    });
  });

  describe('restore', () => {
    it('should call backupService.restoreBackup with confirmRestore and confirmDowntime', async () => {
      mockBackupService.restoreBackup.mockResolvedValue({ success: true });
      const result = await controller.restore('test.sql', true, true, 1);
      expect(result).toEqual({ success: true });
      expect(service.restoreBackup).toHaveBeenCalledWith('test.sql', true, true, 1);
    });
  });
});
