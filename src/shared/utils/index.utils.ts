import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { customAlphabet } from 'nanoid';

export const generateLongToken = (): string => {
  const token = crypto.randomBytes(3).toString('hex');
  return crypto.createHash('sha512').update(token).digest('hex');
};

export const generateOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  return hash;
};

export const generateRandomNumber = (length = 6): number => {
  // const randomNum = `${(Math.floor(Math.random() + 1000000) * 9000 )}`;
  // return randomNum.padEnd(length, 0).toString().slice(0, length)
  const firstRandom = Math.floor(Math.random() * 1000000000);
  const secondRandom = Math.floor(Math.pow(10, Math.abs(+length / 2 - 1)) + Math.random() * 9 * Math.pow(10, Math.abs(+length / 2 - 1)));
  const randomNum = `${+firstRandom * +secondRandom}`;
  return +randomNum.toString().slice(0, length);
};

export const generateRandomAlphanumericString = (length = 6, includeCapitalLetter = false): string => {
  return customAlphabet(`1234567890abcdefghijklmnopqrstuvwxyz${includeCapitalLetter ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : ''}`, length)();
};

export const PickFromObject = <T, K extends (keyof T)[]>(object: T, items: K): { [key in K[number]]: T[key] } => {
  const newObject = {} as { [key in K[number]]: T[key] };
  for (const item of items) {
    if (item && object[item]) {
      newObject[item] = object[item];
    }
  }
  return newObject;
};

export const convertArrayOfObjectsToMap = <T extends { [x: string]: any }[], K extends keyof T[number]>(arrayInput: T, key: K) => {
  let objectMap = {} as { [x in T[number][K]]: T[number] };
  arrayInput.forEach((item) => {
    const mapKey = item[key as T[number][K]];
    objectMap[mapKey] = item;
  });
  return objectMap;
};

export const sortByDateProperty = <T extends Record<string, any>>(
  arr: T[],
  prop: ExtractDatePropertyNames<T>,
  order: 'ASC' | 'DESC' = 'DESC',
): T[] => {
  // return arr.sort((a,b) =>  new Date(b[prop]).getTime() -  new Date(a[prop]).getTime())
  return arr.sort((a, b) =>
    order === 'DESC' ? new Date(b[prop]).getTime() - new Date(a[prop]).getTime() : new Date(a[prop]).getTime() - new Date(b[prop]).getTime(),
  );
};

export const sortByProperty = <T extends Record<string, any>>(arr: T[], prop: keyof T, order: 'ASC' | 'DESC' = 'DESC'): T[] => {
  return arr.sort((a, b) => (order === 'DESC' ? b[prop] - a[prop] : a[prop] - b[prop]));
};

type ExtractStringPropertyNames<T> = { [K in keyof T]: T[K] extends string ? K : never }[keyof T];
// type ExtractDatePropertyNames<T> = { [K in keyof T]: T[K] extends Date ? K : never }[keyof T];
type ExtractNumberPropertyNames<T> = { [K in keyof T]: T[K] extends number ? K : never }[keyof T];
type ExtractDatePropertyNames<T> = { [K in keyof T]: T[K] extends Date ? K : never }[keyof T];

export type PickAndRename<T, K extends keyof T, R extends PropertyKey> = { [P in R]: T[K] };

export const getBeginningOfDay = (date: Date | string) => new Date(new Date(date).setHours(0, 0, 0, 0));

export const getEndOfDay = (date: Date | string) => new Date(new Date(date).setHours(23, 59, 59, 0));
