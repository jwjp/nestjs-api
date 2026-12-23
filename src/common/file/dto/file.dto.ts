import { IsNotEmpty, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { ResponseDto } from '../../auth/response.dto';
import { Type } from 'class-transformer';
import { File } from '../entities/file.entity';

export class UploadS3FilesDto {
  /**
   * Files
   */
  @ApiProperty({ type: Array, format: 'binary', required: true })
  files: Array<Express.Multer.File>;

  /**
   * Branch ID primary key value
   */
  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      message: '지점 ID 값은 숫자 형태만 올 수 있습니다.',
    },
  )
  @IsNotEmpty({
    message: '지점 ID 값은 빈 값이 올 수 없습니다.',
  })
  @Type(() => Number)
  branchId: number;
}

export class UploadS3ResultDto {
  url: string;
  result: boolean;
}

export class UploadS3FilesResponse extends PartialType(ResponseDto) {
  result: boolean;
  statusCode: number;
  request: string;
  timestamp: string;
  message: UploadS3ResultDto[];
}

export class FileIdDto {
  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      message: 'ID 값은 숫자 형태만 올 수 있습니다.',
    },
  )
  @Type(() => Number)
  id: number;
}

export class S3FileListPageDto {
  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      message: '지점 ID 값은 숫자 형태만 올 수 있습니다.',
    },
  )
  @Type(() => Number)
  branch: number;

  /**
   * Page number (minimum 1)
   * @example 1
   */
  @IsOptional()
  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      message: '페이지 번호는 숫자 형태만 올 수 있습니다.',
    },
  )
  @Type(() => Number)
  @Min(1, {
    message: '최소 1 이상으로 입력해야 합니다.',
  })
  page?: number = 1;

  /**
   * Items per page (minimum 1, maximum 100)
   * @example 10
   */
  @IsOptional()
  @IsNumber(
    {
      allowNaN: false,
      allowInfinity: false,
    },
    {
      message: '페이지 당 표시 할 개수는 숫자 형태만 올 수 있습니다.',
    },
  )
  @Type(() => Number)
  @Min(1, {
    message: '최소 1 까지 입력 가능합니다.',
  })
  @Max(100, {
    message: '최대 100 까지 입력 가능합니다.',
  })
  perPage?: number = 10;
}

/**
 * (Swagger) File details result, including the interceptor response
 */
export class FileDetailResponseDto extends PartialType(ResponseDto) {
  result: boolean;
  statusCode: number;
  request: string;
  timestamp: string;
  message: File & { downloadUrl: string };
}

/**
 * (Swagger) File list result, including the interceptor response
 */
export class FileListResponseDto extends PartialType(ResponseDto) {
  result: boolean;
  statusCode: number;
  request: string;
  timestamp: string;
  message: File[];
  total?: number;
}
