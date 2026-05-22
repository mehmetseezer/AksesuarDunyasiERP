import { Test, TestingModule } from '@nestjs/testing';
import { BulkProductController } from './bulk-product.controller';
import { BulkProductService } from './bulk-product.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { ThrottlerGuard } from '@nestjs/throttler';

describe('BulkProductController', () => {
  let controller: BulkProductController;
  let service: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BulkProductController],
      providers: [
        {
          provide: BulkProductService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<BulkProductController>(BulkProductController);
    service = module.get<BulkProductService>(BulkProductService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
