import { Test, TestingModule } from '@nestjs/testing';
import { BackupService } from './backup.service';
import { InternalServerErrorException, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import * as child_process from 'child_process';
import * as path from 'path';

jest.mock('fs');
jest.mock('child_process', () => ({
  exec: jest.fn(),
}));

describe('BackupService', () => {
  let service: BackupService;
  const originalEnv = process.env;

  beforeEach(async () => {
    process.env = {
      ...originalEnv,
      DATABASE_URL: 'mysql://testuser:testpass@localhost:3306/testdb',
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [BackupService],
    }).compile();

    service = module.get<BackupService>(BackupService);
    jest.clearAllMocks();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createBackup', () => {
    it('should create backup successfully', async () => {
      const mockExec = child_process.exec as unknown as jest.Mock;
      mockExec.mockImplementation((cmd, opts, callback) => {
        callback(null, { stdout: '', stderr: '' });
      });

      const mockStat = {
        size: 1024,
        mtime: new Date(),
      };
      (fs.statSync as jest.Mock).mockReturnValue(mockStat);
      (fs.existsSync as jest.Mock).mockReturnValue(false);

      const result = await service.createBackup(1);

      expect(result).toBeDefined();
      expect(result.size).toBe(1024);
      expect(result.filename).toMatch(/^backup-.*\.sql$/);
      expect(mockExec).toHaveBeenCalled();
    });

    it('should throw InternalServerErrorException if mysqldump fails', async () => {
      const mockExec = child_process.exec as unknown as jest.Mock;
      mockExec.mockImplementation((cmd, opts, callback) => {
        callback(new Error('mysqldump failed'), { stdout: '', stderr: '' });
      });

      (fs.existsSync as jest.Mock).mockReturnValue(true);

      await expect(service.createBackup(1)).rejects.toThrow(InternalServerErrorException);
      expect(fs.unlinkSync).toHaveBeenCalled();
    });
  });

  describe('restoreBackup', () => {
    it('should throw BadRequestException if confirmRestore is false', async () => {
      await expect(service.restoreBackup('test.sql', false, true, 1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if confirmDowntime is false', async () => {
      await expect(service.restoreBackup('test.sql', true, false, 1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if backup file does not exist', async () => {
      (fs.existsSync as jest.Mock).mockReturnValue(false);

      await expect(service.restoreBackup('nonexistent.sql', true, true, 1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should restore database successfully when confirmed', async () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);
      const mockExec = child_process.exec as unknown as jest.Mock;
      mockExec.mockImplementation((cmd, opts, callback) => {
        callback(null, { stdout: '', stderr: '' });
      });

      const result = await service.restoreBackup('backup-2026.sql', true, true, 1);

      expect(result).toEqual({
        success: true,
        message: 'Veritabanı yedekten başarıyla geri yüklendi',
      });
      expect(mockExec).toHaveBeenCalled();
    });

    it('should throw InternalServerErrorException if mysql command fails during restore', async () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);
      const mockExec = child_process.exec as unknown as jest.Mock;
      mockExec.mockImplementation((cmd, opts, callback) => {
        callback(new Error('mysql execution failed'), { stdout: '', stderr: '' });
      });

      await expect(service.restoreBackup('backup-2026.sql', true, true, 1)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('getBackupPath', () => {
    it('should return absolute file path if backup exists', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);
      const result = service.getBackupPath('test.sql');
      expect(result).toContain('test.sql');
    });

    it('should throw BadRequestException if backup does not exist', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(false);
      expect(() => service.getBackupPath('nonexistent.sql')).toThrow(BadRequestException);
    });
  });
});
