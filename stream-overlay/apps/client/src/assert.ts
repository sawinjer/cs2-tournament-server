type Falsy = null | undefined | false | "" | [];

type NonFalsy<T> = T extends Falsy ? never : T;

export const assert = <T>(
  shouldBeTrue: T,
  errorIfNot: Error,
): NonFalsy<Exclude<T, Falsy>> => {
  if (!shouldBeTrue) {
    throw errorIfNot;
  }

  return shouldBeTrue as NonFalsy<Exclude<T, Falsy>>;
};
