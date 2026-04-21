import { PartialType } from '@nestjs/swagger';
import { CreateNewProductDto } from './create-new-product.dto';

export class UpdateNewProductDto extends PartialType(CreateNewProductDto) {}