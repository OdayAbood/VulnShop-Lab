import { BadRequestException, Controller, Get, Query, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
const re = /^[1-9]\d*$/
const MAX_INT4 = 2147483647
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}


  @Get()
  findAll(@Query('q') q?: unknown) {
    let search: string | undefined;
    if (q !== undefined) {
      if (typeof q !== 'string' || q.length > 100) {
        throw new BadRequestException('Invalid search query');
      }
      search = q;
    }
    return this.productsService.findAll(search);
  }
  @Get(":id")
  findOne(@Param('id') id: string){
    const numID = +id
    if(!re.test(id)){
      throw new BadRequestException()
    }
    if(numID > MAX_INT4 ) throw new BadRequestException()
    return this.productsService.findOne(numID);
  }
}