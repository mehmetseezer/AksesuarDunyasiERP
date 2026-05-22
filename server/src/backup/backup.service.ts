import { Injectable, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs';

const execPromise = promisify(exec);

@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name);
  private readonly backupDir = path.join(process.cwd(), 'backups');

  constructor() {
    // Ensure backups directory exists without crashing application startup
    try {
      if (!fs.existsSync(this.backupDir)) {
        fs.mkdirSync(this.backupDir, { recursive: true });
      }
    } catch (error) {
      this.logger.error(
        `Yedekleme klasörü oluşturulamadı. Sunucu izinlerini kontrol edin. Yol: ${this.backupDir}. Hata: ${error.message}`,
      );
    }
  }

  private getDbConfig() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new InternalServerErrorException('DATABASE_URL environment variable is not defined.');
    }

    try {
      const parsed = new URL(databaseUrl);
      return {
        host: parsed.hostname,
        port: parsed.port || '3306',
        username: parsed.username,
        password: decodeURIComponent(parsed.password),
        database: parsed.pathname.substring(1).split('?')[0], // Extract database name, strip query parameters
      };
    } catch (error) {
      throw new InternalServerErrorException('DATABASE_URL parsing error: ' + error.message);
    }
  }

  async createBackup(employeeId: number) {
    // Verify backup directory exists and is writable
    try {
      if (!fs.existsSync(this.backupDir)) {
        fs.mkdirSync(this.backupDir, { recursive: true });
      }
    } catch (error) {
      throw new InternalServerErrorException(
        `Yedekleme klasörüne yazma izni yok. Lütfen sunucu izinlerini kontrol edin. Yol: ${this.backupDir}. Hata: ${error.message}`,
      );
    }

    const config = this.getDbConfig();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup-${timestamp}.sql`;
    const backupFilePath = path.join(this.backupDir, filename);

    // Using MYSQL_PWD env variable to pass password securely without exposing it in the command line process list
    const env = { ...process.env, MYSQL_PWD: config.password };
    const command = `mysqldump -h ${config.host} -P ${config.port} -u ${config.username} ${config.database} > "${backupFilePath}"`;

    try {
      await execPromise(command, { env });
      this.logger.log(`Database backup created successfully: ${filename} by employee #${employeeId}`);
      
      const stats = fs.statSync(backupFilePath);
      return {
        filename,
        size: stats.size,
        createdAt: stats.mtime,
      };
    } catch (error) {
      this.logger.error(`Database backup failed: ${error.message}`);
      // Clean up file if it was partially created
      if (fs.existsSync(backupFilePath)) {
        fs.unlinkSync(backupFilePath);
      }
      throw new InternalServerErrorException(
        'Yedek oluşturulamadı. Lütfen sunucuda "mysqldump" (veya "mariadb-dump") komutunun yüklü ve PATH değişkeninde tanımlı olduğunu kontrol edin. Hata: ' + error.message,
      );
    }
  }

  async findAll() {
    try {
      const files = fs.readdirSync(this.backupDir);
      const backups = files
        .filter((file) => file.startsWith('backup-') && file.endsWith('.sql'))
        .map((file) => {
          const filePath = path.join(this.backupDir, file);
          const stats = fs.statSync(filePath);
          return {
            filename: file,
            size: stats.size,
            createdAt: stats.mtime,
          };
        })
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()); // Sort new to old

      return backups;
    } catch (error) {
      this.logger.error(`Failed to list backups: ${error.message}`);
      throw new InternalServerErrorException('Yedek listesi alınamadı: ' + error.message);
    }
  }

  getBackupPath(filename: string): string {
    const safeFilename = path.basename(filename);
    const filePath = path.join(this.backupDir, safeFilename);

    if (!fs.existsSync(filePath)) {
      throw new BadRequestException('Belirtilen yedek dosyası bulunamadı.');
    }
    return filePath;
  }

  async removeBackup(filename: string) {
    const filePath = this.getBackupPath(filename);
    const safeFilename = path.basename(filename);

    try {
      fs.unlinkSync(filePath);
      this.logger.log(`Database backup deleted: ${safeFilename}`);
      return { success: true, message: 'Yedek başarıyla silindi' };
    } catch (error) {
      this.logger.error(`Failed to delete backup: ${error.message}`);
      throw new InternalServerErrorException('Yedek silinemez: ' + error.message);
    }
  }

  async restoreBackup(filename: string, confirmRestore: boolean, confirmDowntime: boolean, employeeId: number) {
    if (!confirmRestore) {
      throw new BadRequestException('Veritabanını geri yüklemek için onay vermelisiniz.');
    }
    if (!confirmDowntime) {
      throw new BadRequestException('Sistem kesintisini (downtime) onaylamalısınız.');
    }

    const filePath = this.getBackupPath(filename);
    const safeFilename = path.basename(filename);

    const config = this.getDbConfig();
    const env = { ...process.env, MYSQL_PWD: config.password };
    const command = `mysql -h ${config.host} -P ${config.port} -u ${config.username} ${config.database} < "${filePath}"`;

    try {
      this.logger.warn(`Restoring database to backup: ${safeFilename} by employee #${employeeId}`);
      await execPromise(command, { env });
      this.logger.log(`Database restore completed successfully: ${safeFilename}`);
      return { success: true, message: 'Veritabanı yedekten başarıyla geri yüklendi' };
    } catch (error) {
      this.logger.error(`Database restore failed: ${error.message}`);
      throw new InternalServerErrorException(
        'Veritabanı geri yüklenemedi. Lütfen sunucuda "mysql" (veya "mariadb") komutunun yüklü ve PATH değişkeninde tanımlı olduğunu kontrol edin. Hata: ' + error.message,
      );
    }
  }
}
