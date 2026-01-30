import { ArgumentMetadata, Injectable, PipeTransform, UnprocessableEntityException } from '@nestjs/common';
import { ClassConstructor, plainToClass } from 'class-transformer';
import { validate, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { isValidObjectId } from 'mongoose';

/**
 * Validate the payload will be sending or receiving, make sure the data is suitable
 *
 * @param dto The DTO object to validate
 * @param obj The object recieved from input
 *
 * @example
 * ```ts
 *  await ServiceInputValidatorDto(RegisterDTO, registerData);
 * ```
 */
export const ServiceInputValidatorDto = async <T extends ClassConstructor<any>>(dto: T, obj: Object) => {
  // tranform the literal object to class object
  const objInstance = plainToClass(dto, obj);
  // validating and check the errors, throw the errors if exist
  const errors = await validate(objInstance);
  // console.log({ errors });
  // errors is an array of validation errors
  if (errors.length > 0) {
    // console.log({ demo: errors[0].constraints });
    // throw new HttpException(`validation failed. The error fields : ${errors.map(({ property }) => property)}`, HttpStatus.UNPROCESSABLE_ENTITY, { cause: errors });
    throw new TypeError(`validation failed. The error fields : ${errors.map(({ property }) => property)}`);
  }
};

@ValidatorConstraint({ name: 'isObjectId', async: false })
export class IsObjectIdConstraint implements ValidatorConstraintInterface {
  validate(propertyValue: string, args: ValidationArguments) {
    return isValidObjectId(propertyValue);
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} must be a valid id`;
  }
}

@Injectable()
export class ValidateMongoId implements PipeTransform<string> {
  transform(value: string, metadata: ArgumentMetadata): string {
    // Optional casting into ObjectId if wanted!
    if (isValidObjectId(value)) {
      return value;
    }

    // if(ObjectId.isValid(value)){
    //     if((String)(new ObjectId(value)) === value)
    //         return value;
    //     throw new BadRequestException
    // }
    throw new UnprocessableEntityException(`${metadata.data} must be a valid id`);
  }
}
