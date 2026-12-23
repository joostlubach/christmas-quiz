import { Module } from '@nestjs/common';
import { GroupPhotoController } from './group-photo.controller';

@Module({
  controllers: [GroupPhotoController],
})
export class GroupPhotoModule {}
