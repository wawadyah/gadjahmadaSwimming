
/**
 * Client
**/

import * as runtime from './runtime/client.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model User
 * 
 */
export type User = $Result.DefaultSelection<Prisma.$UserPayload>
/**
 * Model AthleteDocument
 * 
 */
export type AthleteDocument = $Result.DefaultSelection<Prisma.$AthleteDocumentPayload>
/**
 * Model SwimmingCategory
 * 
 */
export type SwimmingCategory = $Result.DefaultSelection<Prisma.$SwimmingCategoryPayload>
/**
 * Model Athlete
 * 
 */
export type Athlete = $Result.DefaultSelection<Prisma.$AthletePayload>
/**
 * Model Registration
 * 
 */
export type Registration = $Result.DefaultSelection<Prisma.$RegistrationPayload>
/**
 * Model Payment
 * 
 */
export type Payment = $Result.DefaultSelection<Prisma.$PaymentPayload>
/**
 * Model RaceHeat
 * 
 */
export type RaceHeat = $Result.DefaultSelection<Prisma.$RaceHeatPayload>
/**
 * Model RaceResult
 * 
 */
export type RaceResult = $Result.DefaultSelection<Prisma.$RaceResultPayload>
/**
 * Model Notification
 * 
 */
export type Notification = $Result.DefaultSelection<Prisma.$NotificationPayload>
/**
 * Model EventBook
 * 
 */
export type EventBook = $Result.DefaultSelection<Prisma.$EventBookPayload>

/**
 * Enums
 */
export namespace $Enums {
  export const Role: {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  REFEREE: 'REFEREE'
};

export type Role = (typeof Role)[keyof typeof Role]


export const Gender: {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  MIXED: 'MIXED'
};

export type Gender = (typeof Gender)[keyof typeof Gender]


export const AthleteStatus: {
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED'
};

export type AthleteStatus = (typeof AthleteStatus)[keyof typeof AthleteStatus]


export const Status: {
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED'
};

export type Status = (typeof Status)[keyof typeof Status]


export const DocStatus: {
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED'
};

export type DocStatus = (typeof DocStatus)[keyof typeof DocStatus]


export const RegistrationStatus: {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED'
};

export type RegistrationStatus = (typeof RegistrationStatus)[keyof typeof RegistrationStatus]


export const PaymentStatus: {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  REJECTED: 'REJECTED'
};

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus]


export const HeatStatus: {
  SCHEDULED: 'SCHEDULED',
  ON_GOING: 'ON_GOING',
  FINISHED: 'FINISHED'
};

export type HeatStatus = (typeof HeatStatus)[keyof typeof HeatStatus]


export const NotifType: {
  INFO: 'INFO',
  WARNING: 'WARNING',
  SUCCESS: 'SUCCESS',
  DANGER: 'DANGER'
};

export type NotifType = (typeof NotifType)[keyof typeof NotifType]


export const BookType: {
  PROGRAM_BOOK: 'PROGRAM_BOOK',
  RESULT_BOOK: 'RESULT_BOOK'
};

export type BookType = (typeof BookType)[keyof typeof BookType]


export const DocType: {
  IDENTITY_CARD: 'IDENTITY_CARD',
  STUDENT_CARD: 'STUDENT_CARD',
  PHOTO: 'PHOTO',
  HEALTH_CERT: 'HEALTH_CERT',
  CERTIFICATE: 'CERTIFICATE',
  OTHER: 'OTHER'
};

export type DocType = (typeof DocType)[keyof typeof DocType]

}

export type Role = $Enums.Role

export const Role: typeof $Enums.Role

export type Gender = $Enums.Gender

export const Gender: typeof $Enums.Gender

export type AthleteStatus = $Enums.AthleteStatus

export const AthleteStatus: typeof $Enums.AthleteStatus

export type Status = $Enums.Status

export const Status: typeof $Enums.Status

export type DocStatus = $Enums.DocStatus

export const DocStatus: typeof $Enums.DocStatus

export type RegistrationStatus = $Enums.RegistrationStatus

export const RegistrationStatus: typeof $Enums.RegistrationStatus

export type PaymentStatus = $Enums.PaymentStatus

export const PaymentStatus: typeof $Enums.PaymentStatus

export type HeatStatus = $Enums.HeatStatus

export const HeatStatus: typeof $Enums.HeatStatus

export type NotifType = $Enums.NotifType

export const NotifType: typeof $Enums.NotifType

export type BookType = $Enums.BookType

export const BookType: typeof $Enums.BookType

export type DocType = $Enums.DocType

export const DocType: typeof $Enums.DocType

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient({
 *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
 * })
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://pris.ly/d/client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient({
   *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
   * })
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://pris.ly/d/client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/orm/prisma-client/queries/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>

  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.user`: Exposes CRUD operations for the **User** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Users
    * const users = await prisma.user.findMany()
    * ```
    */
  get user(): Prisma.UserDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.athleteDocument`: Exposes CRUD operations for the **AthleteDocument** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more AthleteDocuments
    * const athleteDocuments = await prisma.athleteDocument.findMany()
    * ```
    */
  get athleteDocument(): Prisma.AthleteDocumentDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.swimmingCategory`: Exposes CRUD operations for the **SwimmingCategory** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more SwimmingCategories
    * const swimmingCategories = await prisma.swimmingCategory.findMany()
    * ```
    */
  get swimmingCategory(): Prisma.SwimmingCategoryDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.athlete`: Exposes CRUD operations for the **Athlete** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Athletes
    * const athletes = await prisma.athlete.findMany()
    * ```
    */
  get athlete(): Prisma.AthleteDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.registration`: Exposes CRUD operations for the **Registration** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Registrations
    * const registrations = await prisma.registration.findMany()
    * ```
    */
  get registration(): Prisma.RegistrationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.payment`: Exposes CRUD operations for the **Payment** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Payments
    * const payments = await prisma.payment.findMany()
    * ```
    */
  get payment(): Prisma.PaymentDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.raceHeat`: Exposes CRUD operations for the **RaceHeat** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more RaceHeats
    * const raceHeats = await prisma.raceHeat.findMany()
    * ```
    */
  get raceHeat(): Prisma.RaceHeatDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.raceResult`: Exposes CRUD operations for the **RaceResult** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more RaceResults
    * const raceResults = await prisma.raceResult.findMany()
    * ```
    */
  get raceResult(): Prisma.RaceResultDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.notification`: Exposes CRUD operations for the **Notification** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Notifications
    * const notifications = await prisma.notification.findMany()
    * ```
    */
  get notification(): Prisma.NotificationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.eventBook`: Exposes CRUD operations for the **EventBook** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more EventBooks
    * const eventBooks = await prisma.eventBook.findMany()
    * ```
    */
  get eventBook(): Prisma.EventBookDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 7.8.0
   * Query Engine version: 3c6e192761c0362d496ed980de936e2f3cebcd3a
   */
  export type PrismaVersion = {
    client: string
    engine: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import Bytes = runtime.Bytes
  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    User: 'User',
    AthleteDocument: 'AthleteDocument',
    SwimmingCategory: 'SwimmingCategory',
    Athlete: 'Athlete',
    Registration: 'Registration',
    Payment: 'Payment',
    RaceHeat: 'RaceHeat',
    RaceResult: 'RaceResult',
    Notification: 'Notification',
    EventBook: 'EventBook'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]



  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "user" | "athleteDocument" | "swimmingCategory" | "athlete" | "registration" | "payment" | "raceHeat" | "raceResult" | "notification" | "eventBook"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      User: {
        payload: Prisma.$UserPayload<ExtArgs>
        fields: Prisma.UserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findFirst: {
            args: Prisma.UserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findMany: {
            args: Prisma.UserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          create: {
            args: Prisma.UserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          createMany: {
            args: Prisma.UserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          delete: {
            args: Prisma.UserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          update: {
            args: Prisma.UserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          deleteMany: {
            args: Prisma.UserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.UserUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          upsert: {
            args: Prisma.UserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          aggregate: {
            args: Prisma.UserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUser>
          }
          groupBy: {
            args: Prisma.UserGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserCountArgs<ExtArgs>
            result: $Utils.Optional<UserCountAggregateOutputType> | number
          }
        }
      }
      AthleteDocument: {
        payload: Prisma.$AthleteDocumentPayload<ExtArgs>
        fields: Prisma.AthleteDocumentFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AthleteDocumentFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AthleteDocumentFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>
          }
          findFirst: {
            args: Prisma.AthleteDocumentFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AthleteDocumentFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>
          }
          findMany: {
            args: Prisma.AthleteDocumentFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>[]
          }
          create: {
            args: Prisma.AthleteDocumentCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>
          }
          createMany: {
            args: Prisma.AthleteDocumentCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.AthleteDocumentCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>[]
          }
          delete: {
            args: Prisma.AthleteDocumentDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>
          }
          update: {
            args: Prisma.AthleteDocumentUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>
          }
          deleteMany: {
            args: Prisma.AthleteDocumentDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AthleteDocumentUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.AthleteDocumentUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>[]
          }
          upsert: {
            args: Prisma.AthleteDocumentUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthleteDocumentPayload>
          }
          aggregate: {
            args: Prisma.AthleteDocumentAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAthleteDocument>
          }
          groupBy: {
            args: Prisma.AthleteDocumentGroupByArgs<ExtArgs>
            result: $Utils.Optional<AthleteDocumentGroupByOutputType>[]
          }
          count: {
            args: Prisma.AthleteDocumentCountArgs<ExtArgs>
            result: $Utils.Optional<AthleteDocumentCountAggregateOutputType> | number
          }
        }
      }
      SwimmingCategory: {
        payload: Prisma.$SwimmingCategoryPayload<ExtArgs>
        fields: Prisma.SwimmingCategoryFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SwimmingCategoryFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SwimmingCategoryFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>
          }
          findFirst: {
            args: Prisma.SwimmingCategoryFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SwimmingCategoryFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>
          }
          findMany: {
            args: Prisma.SwimmingCategoryFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>[]
          }
          create: {
            args: Prisma.SwimmingCategoryCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>
          }
          createMany: {
            args: Prisma.SwimmingCategoryCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SwimmingCategoryCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>[]
          }
          delete: {
            args: Prisma.SwimmingCategoryDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>
          }
          update: {
            args: Prisma.SwimmingCategoryUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>
          }
          deleteMany: {
            args: Prisma.SwimmingCategoryDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SwimmingCategoryUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SwimmingCategoryUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>[]
          }
          upsert: {
            args: Prisma.SwimmingCategoryUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SwimmingCategoryPayload>
          }
          aggregate: {
            args: Prisma.SwimmingCategoryAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSwimmingCategory>
          }
          groupBy: {
            args: Prisma.SwimmingCategoryGroupByArgs<ExtArgs>
            result: $Utils.Optional<SwimmingCategoryGroupByOutputType>[]
          }
          count: {
            args: Prisma.SwimmingCategoryCountArgs<ExtArgs>
            result: $Utils.Optional<SwimmingCategoryCountAggregateOutputType> | number
          }
        }
      }
      Athlete: {
        payload: Prisma.$AthletePayload<ExtArgs>
        fields: Prisma.AthleteFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AthleteFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AthleteFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>
          }
          findFirst: {
            args: Prisma.AthleteFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AthleteFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>
          }
          findMany: {
            args: Prisma.AthleteFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>[]
          }
          create: {
            args: Prisma.AthleteCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>
          }
          createMany: {
            args: Prisma.AthleteCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.AthleteCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>[]
          }
          delete: {
            args: Prisma.AthleteDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>
          }
          update: {
            args: Prisma.AthleteUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>
          }
          deleteMany: {
            args: Prisma.AthleteDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AthleteUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.AthleteUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>[]
          }
          upsert: {
            args: Prisma.AthleteUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AthletePayload>
          }
          aggregate: {
            args: Prisma.AthleteAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAthlete>
          }
          groupBy: {
            args: Prisma.AthleteGroupByArgs<ExtArgs>
            result: $Utils.Optional<AthleteGroupByOutputType>[]
          }
          count: {
            args: Prisma.AthleteCountArgs<ExtArgs>
            result: $Utils.Optional<AthleteCountAggregateOutputType> | number
          }
        }
      }
      Registration: {
        payload: Prisma.$RegistrationPayload<ExtArgs>
        fields: Prisma.RegistrationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.RegistrationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.RegistrationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>
          }
          findFirst: {
            args: Prisma.RegistrationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.RegistrationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>
          }
          findMany: {
            args: Prisma.RegistrationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>[]
          }
          create: {
            args: Prisma.RegistrationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>
          }
          createMany: {
            args: Prisma.RegistrationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.RegistrationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>[]
          }
          delete: {
            args: Prisma.RegistrationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>
          }
          update: {
            args: Prisma.RegistrationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>
          }
          deleteMany: {
            args: Prisma.RegistrationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.RegistrationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.RegistrationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>[]
          }
          upsert: {
            args: Prisma.RegistrationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RegistrationPayload>
          }
          aggregate: {
            args: Prisma.RegistrationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateRegistration>
          }
          groupBy: {
            args: Prisma.RegistrationGroupByArgs<ExtArgs>
            result: $Utils.Optional<RegistrationGroupByOutputType>[]
          }
          count: {
            args: Prisma.RegistrationCountArgs<ExtArgs>
            result: $Utils.Optional<RegistrationCountAggregateOutputType> | number
          }
        }
      }
      Payment: {
        payload: Prisma.$PaymentPayload<ExtArgs>
        fields: Prisma.PaymentFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PaymentFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PaymentFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>
          }
          findFirst: {
            args: Prisma.PaymentFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PaymentFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>
          }
          findMany: {
            args: Prisma.PaymentFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>[]
          }
          create: {
            args: Prisma.PaymentCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>
          }
          createMany: {
            args: Prisma.PaymentCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PaymentCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>[]
          }
          delete: {
            args: Prisma.PaymentDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>
          }
          update: {
            args: Prisma.PaymentUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>
          }
          deleteMany: {
            args: Prisma.PaymentDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PaymentUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PaymentUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>[]
          }
          upsert: {
            args: Prisma.PaymentUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PaymentPayload>
          }
          aggregate: {
            args: Prisma.PaymentAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePayment>
          }
          groupBy: {
            args: Prisma.PaymentGroupByArgs<ExtArgs>
            result: $Utils.Optional<PaymentGroupByOutputType>[]
          }
          count: {
            args: Prisma.PaymentCountArgs<ExtArgs>
            result: $Utils.Optional<PaymentCountAggregateOutputType> | number
          }
        }
      }
      RaceHeat: {
        payload: Prisma.$RaceHeatPayload<ExtArgs>
        fields: Prisma.RaceHeatFieldRefs
        operations: {
          findUnique: {
            args: Prisma.RaceHeatFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.RaceHeatFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>
          }
          findFirst: {
            args: Prisma.RaceHeatFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.RaceHeatFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>
          }
          findMany: {
            args: Prisma.RaceHeatFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>[]
          }
          create: {
            args: Prisma.RaceHeatCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>
          }
          createMany: {
            args: Prisma.RaceHeatCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.RaceHeatCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>[]
          }
          delete: {
            args: Prisma.RaceHeatDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>
          }
          update: {
            args: Prisma.RaceHeatUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>
          }
          deleteMany: {
            args: Prisma.RaceHeatDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.RaceHeatUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.RaceHeatUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>[]
          }
          upsert: {
            args: Prisma.RaceHeatUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceHeatPayload>
          }
          aggregate: {
            args: Prisma.RaceHeatAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateRaceHeat>
          }
          groupBy: {
            args: Prisma.RaceHeatGroupByArgs<ExtArgs>
            result: $Utils.Optional<RaceHeatGroupByOutputType>[]
          }
          count: {
            args: Prisma.RaceHeatCountArgs<ExtArgs>
            result: $Utils.Optional<RaceHeatCountAggregateOutputType> | number
          }
        }
      }
      RaceResult: {
        payload: Prisma.$RaceResultPayload<ExtArgs>
        fields: Prisma.RaceResultFieldRefs
        operations: {
          findUnique: {
            args: Prisma.RaceResultFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.RaceResultFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>
          }
          findFirst: {
            args: Prisma.RaceResultFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.RaceResultFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>
          }
          findMany: {
            args: Prisma.RaceResultFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>[]
          }
          create: {
            args: Prisma.RaceResultCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>
          }
          createMany: {
            args: Prisma.RaceResultCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.RaceResultCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>[]
          }
          delete: {
            args: Prisma.RaceResultDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>
          }
          update: {
            args: Prisma.RaceResultUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>
          }
          deleteMany: {
            args: Prisma.RaceResultDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.RaceResultUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.RaceResultUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>[]
          }
          upsert: {
            args: Prisma.RaceResultUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RaceResultPayload>
          }
          aggregate: {
            args: Prisma.RaceResultAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateRaceResult>
          }
          groupBy: {
            args: Prisma.RaceResultGroupByArgs<ExtArgs>
            result: $Utils.Optional<RaceResultGroupByOutputType>[]
          }
          count: {
            args: Prisma.RaceResultCountArgs<ExtArgs>
            result: $Utils.Optional<RaceResultCountAggregateOutputType> | number
          }
        }
      }
      Notification: {
        payload: Prisma.$NotificationPayload<ExtArgs>
        fields: Prisma.NotificationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.NotificationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.NotificationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          findFirst: {
            args: Prisma.NotificationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.NotificationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          findMany: {
            args: Prisma.NotificationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[]
          }
          create: {
            args: Prisma.NotificationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          createMany: {
            args: Prisma.NotificationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.NotificationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[]
          }
          delete: {
            args: Prisma.NotificationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          update: {
            args: Prisma.NotificationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          deleteMany: {
            args: Prisma.NotificationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.NotificationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.NotificationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[]
          }
          upsert: {
            args: Prisma.NotificationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          aggregate: {
            args: Prisma.NotificationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateNotification>
          }
          groupBy: {
            args: Prisma.NotificationGroupByArgs<ExtArgs>
            result: $Utils.Optional<NotificationGroupByOutputType>[]
          }
          count: {
            args: Prisma.NotificationCountArgs<ExtArgs>
            result: $Utils.Optional<NotificationCountAggregateOutputType> | number
          }
        }
      }
      EventBook: {
        payload: Prisma.$EventBookPayload<ExtArgs>
        fields: Prisma.EventBookFieldRefs
        operations: {
          findUnique: {
            args: Prisma.EventBookFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.EventBookFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>
          }
          findFirst: {
            args: Prisma.EventBookFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.EventBookFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>
          }
          findMany: {
            args: Prisma.EventBookFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>[]
          }
          create: {
            args: Prisma.EventBookCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>
          }
          createMany: {
            args: Prisma.EventBookCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.EventBookCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>[]
          }
          delete: {
            args: Prisma.EventBookDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>
          }
          update: {
            args: Prisma.EventBookUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>
          }
          deleteMany: {
            args: Prisma.EventBookDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.EventBookUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.EventBookUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>[]
          }
          upsert: {
            args: Prisma.EventBookUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventBookPayload>
          }
          aggregate: {
            args: Prisma.EventBookAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEventBook>
          }
          groupBy: {
            args: Prisma.EventBookGroupByArgs<ExtArgs>
            result: $Utils.Optional<EventBookGroupByOutputType>[]
          }
          count: {
            args: Prisma.EventBookCountArgs<ExtArgs>
            result: $Utils.Optional<EventBookCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     * 
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     * 
     * ```
     * Read more in our [docs](https://pris.ly/d/logging).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * Instance of a Driver Adapter, e.g., like one provided by `@prisma/adapter-planetscale`
     */
    adapter?: runtime.SqlDriverAdapterFactory
    /**
     * Prisma Accelerate URL allowing the client to connect through Accelerate instead of a direct database.
     */
    accelerateUrl?: string
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
    /**
     * SQL commenter plugins that add metadata to SQL queries as comments.
     * Comments follow the sqlcommenter format: https://google.github.io/sqlcommenter/
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   adapter,
     *   comments: [
     *     traceContext(),
     *     queryInsights(),
     *   ],
     * })
     * ```
     */
    comments?: runtime.SqlCommenterPlugin[]
  }
  export type GlobalOmitConfig = {
    user?: UserOmit
    athleteDocument?: AthleteDocumentOmit
    swimmingCategory?: SwimmingCategoryOmit
    athlete?: AthleteOmit
    registration?: RegistrationOmit
    payment?: PaymentOmit
    raceHeat?: RaceHeatOmit
    raceResult?: RaceResultOmit
    notification?: NotificationOmit
    eventBook?: EventBookOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<
    T extends LogDefinition ? T['level'] : T
  >;

  export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition>
    ? GetLogType<T[number]>
    : never;

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type UserCountOutputType
   */

  export type UserCountOutputType = {
    created_users: number
    athletes: number
    registrations: number
    payments: number
    assigned_heats: number
    recorded_results: number
    notifications: number
    sent_notifications: number
    verified_athletes: number
    verified_docs: number
    verified_payments: number
    curated_books: number
  }

  export type UserCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    created_users?: boolean | UserCountOutputTypeCountCreated_usersArgs
    athletes?: boolean | UserCountOutputTypeCountAthletesArgs
    registrations?: boolean | UserCountOutputTypeCountRegistrationsArgs
    payments?: boolean | UserCountOutputTypeCountPaymentsArgs
    assigned_heats?: boolean | UserCountOutputTypeCountAssigned_heatsArgs
    recorded_results?: boolean | UserCountOutputTypeCountRecorded_resultsArgs
    notifications?: boolean | UserCountOutputTypeCountNotificationsArgs
    sent_notifications?: boolean | UserCountOutputTypeCountSent_notificationsArgs
    verified_athletes?: boolean | UserCountOutputTypeCountVerified_athletesArgs
    verified_docs?: boolean | UserCountOutputTypeCountVerified_docsArgs
    verified_payments?: boolean | UserCountOutputTypeCountVerified_paymentsArgs
    curated_books?: boolean | UserCountOutputTypeCountCurated_booksArgs
  }

  // Custom InputTypes
  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserCountOutputType
     */
    select?: UserCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountCreated_usersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountAthletesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AthleteWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountRegistrationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RegistrationWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountPaymentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PaymentWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountAssigned_heatsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RaceHeatWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountRecorded_resultsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RaceResultWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountNotificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountSent_notificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountVerified_athletesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AthleteWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountVerified_docsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AthleteDocumentWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountVerified_paymentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PaymentWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountCurated_booksArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EventBookWhereInput
  }


  /**
   * Count Type SwimmingCategoryCountOutputType
   */

  export type SwimmingCategoryCountOutputType = {
    registrations: number
    race_heats: number
    event_books: number
  }

  export type SwimmingCategoryCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    registrations?: boolean | SwimmingCategoryCountOutputTypeCountRegistrationsArgs
    race_heats?: boolean | SwimmingCategoryCountOutputTypeCountRace_heatsArgs
    event_books?: boolean | SwimmingCategoryCountOutputTypeCountEvent_booksArgs
  }

  // Custom InputTypes
  /**
   * SwimmingCategoryCountOutputType without action
   */
  export type SwimmingCategoryCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategoryCountOutputType
     */
    select?: SwimmingCategoryCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * SwimmingCategoryCountOutputType without action
   */
  export type SwimmingCategoryCountOutputTypeCountRegistrationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RegistrationWhereInput
  }

  /**
   * SwimmingCategoryCountOutputType without action
   */
  export type SwimmingCategoryCountOutputTypeCountRace_heatsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RaceHeatWhereInput
  }

  /**
   * SwimmingCategoryCountOutputType without action
   */
  export type SwimmingCategoryCountOutputTypeCountEvent_booksArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EventBookWhereInput
  }


  /**
   * Count Type AthleteCountOutputType
   */

  export type AthleteCountOutputType = {
    documents: number
    registrations: number
  }

  export type AthleteCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    documents?: boolean | AthleteCountOutputTypeCountDocumentsArgs
    registrations?: boolean | AthleteCountOutputTypeCountRegistrationsArgs
  }

  // Custom InputTypes
  /**
   * AthleteCountOutputType without action
   */
  export type AthleteCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteCountOutputType
     */
    select?: AthleteCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * AthleteCountOutputType without action
   */
  export type AthleteCountOutputTypeCountDocumentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AthleteDocumentWhereInput
  }

  /**
   * AthleteCountOutputType without action
   */
  export type AthleteCountOutputTypeCountRegistrationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RegistrationWhereInput
  }


  /**
   * Count Type RegistrationCountOutputType
   */

  export type RegistrationCountOutputType = {
    race_results: number
  }

  export type RegistrationCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    race_results?: boolean | RegistrationCountOutputTypeCountRace_resultsArgs
  }

  // Custom InputTypes
  /**
   * RegistrationCountOutputType without action
   */
  export type RegistrationCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RegistrationCountOutputType
     */
    select?: RegistrationCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * RegistrationCountOutputType without action
   */
  export type RegistrationCountOutputTypeCountRace_resultsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RaceResultWhereInput
  }


  /**
   * Count Type RaceHeatCountOutputType
   */

  export type RaceHeatCountOutputType = {
    results: number
  }

  export type RaceHeatCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    results?: boolean | RaceHeatCountOutputTypeCountResultsArgs
  }

  // Custom InputTypes
  /**
   * RaceHeatCountOutputType without action
   */
  export type RaceHeatCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeatCountOutputType
     */
    select?: RaceHeatCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * RaceHeatCountOutputType without action
   */
  export type RaceHeatCountOutputTypeCountResultsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RaceResultWhereInput
  }


  /**
   * Models
   */

  /**
   * Model User
   */

  export type AggregateUser = {
    _count: UserCountAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  export type UserMinAggregateOutputType = {
    id: string | null
    name: string | null
    username: string | null
    email: string | null
    password_hash: string | null
    role: $Enums.Role | null
    institution: string | null
    is_active: boolean | null
    created_by: string | null
    created_at: Date | null
    updated_at: Date | null
  }

  export type UserMaxAggregateOutputType = {
    id: string | null
    name: string | null
    username: string | null
    email: string | null
    password_hash: string | null
    role: $Enums.Role | null
    institution: string | null
    is_active: boolean | null
    created_by: string | null
    created_at: Date | null
    updated_at: Date | null
  }

  export type UserCountAggregateOutputType = {
    id: number
    name: number
    username: number
    email: number
    password_hash: number
    role: number
    institution: number
    is_active: number
    created_by: number
    created_at: number
    updated_at: number
    _all: number
  }


  export type UserMinAggregateInputType = {
    id?: true
    name?: true
    username?: true
    email?: true
    password_hash?: true
    role?: true
    institution?: true
    is_active?: true
    created_by?: true
    created_at?: true
    updated_at?: true
  }

  export type UserMaxAggregateInputType = {
    id?: true
    name?: true
    username?: true
    email?: true
    password_hash?: true
    role?: true
    institution?: true
    is_active?: true
    created_by?: true
    created_at?: true
    updated_at?: true
  }

  export type UserCountAggregateInputType = {
    id?: true
    name?: true
    username?: true
    email?: true
    password_hash?: true
    role?: true
    institution?: true
    is_active?: true
    created_by?: true
    created_at?: true
    updated_at?: true
    _all?: true
  }

  export type UserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which User to aggregate.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Users
    **/
    _count?: true | UserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserMaxAggregateInputType
  }

  export type GetUserAggregateType<T extends UserAggregateArgs> = {
        [P in keyof T & keyof AggregateUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser[P]>
      : GetScalarType<T[P], AggregateUser[P]>
  }




  export type UserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
    orderBy?: UserOrderByWithAggregationInput | UserOrderByWithAggregationInput[]
    by: UserScalarFieldEnum[] | UserScalarFieldEnum
    having?: UserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserCountAggregateInputType | true
    _min?: UserMinAggregateInputType
    _max?: UserMaxAggregateInputType
  }

  export type UserGroupByOutputType = {
    id: string
    name: string
    username: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution: string | null
    is_active: boolean
    created_by: string | null
    created_at: Date
    updated_at: Date
    _count: UserCountAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserGroupByOutputType[P]>
            : GetScalarType<T[P], UserGroupByOutputType[P]>
        }
      >
    >


  export type UserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    role?: boolean
    institution?: boolean
    is_active?: boolean
    created_by?: boolean
    created_at?: boolean
    updated_at?: boolean
    creator?: boolean | User$creatorArgs<ExtArgs>
    created_users?: boolean | User$created_usersArgs<ExtArgs>
    athletes?: boolean | User$athletesArgs<ExtArgs>
    registrations?: boolean | User$registrationsArgs<ExtArgs>
    payments?: boolean | User$paymentsArgs<ExtArgs>
    assigned_heats?: boolean | User$assigned_heatsArgs<ExtArgs>
    recorded_results?: boolean | User$recorded_resultsArgs<ExtArgs>
    notifications?: boolean | User$notificationsArgs<ExtArgs>
    sent_notifications?: boolean | User$sent_notificationsArgs<ExtArgs>
    verified_athletes?: boolean | User$verified_athletesArgs<ExtArgs>
    verified_docs?: boolean | User$verified_docsArgs<ExtArgs>
    verified_payments?: boolean | User$verified_paymentsArgs<ExtArgs>
    curated_books?: boolean | User$curated_booksArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    role?: boolean
    institution?: boolean
    is_active?: boolean
    created_by?: boolean
    created_at?: boolean
    updated_at?: boolean
    creator?: boolean | User$creatorArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    role?: boolean
    institution?: boolean
    is_active?: boolean
    created_by?: boolean
    created_at?: boolean
    updated_at?: boolean
    creator?: boolean | User$creatorArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectScalar = {
    id?: boolean
    name?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    role?: boolean
    institution?: boolean
    is_active?: boolean
    created_by?: boolean
    created_at?: boolean
    updated_at?: boolean
  }

  export type UserOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "name" | "username" | "email" | "password_hash" | "role" | "institution" | "is_active" | "created_by" | "created_at" | "updated_at", ExtArgs["result"]["user"]>
  export type UserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    creator?: boolean | User$creatorArgs<ExtArgs>
    created_users?: boolean | User$created_usersArgs<ExtArgs>
    athletes?: boolean | User$athletesArgs<ExtArgs>
    registrations?: boolean | User$registrationsArgs<ExtArgs>
    payments?: boolean | User$paymentsArgs<ExtArgs>
    assigned_heats?: boolean | User$assigned_heatsArgs<ExtArgs>
    recorded_results?: boolean | User$recorded_resultsArgs<ExtArgs>
    notifications?: boolean | User$notificationsArgs<ExtArgs>
    sent_notifications?: boolean | User$sent_notificationsArgs<ExtArgs>
    verified_athletes?: boolean | User$verified_athletesArgs<ExtArgs>
    verified_docs?: boolean | User$verified_docsArgs<ExtArgs>
    verified_payments?: boolean | User$verified_paymentsArgs<ExtArgs>
    curated_books?: boolean | User$curated_booksArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type UserIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    creator?: boolean | User$creatorArgs<ExtArgs>
  }
  export type UserIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    creator?: boolean | User$creatorArgs<ExtArgs>
  }

  export type $UserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "User"
    objects: {
      creator: Prisma.$UserPayload<ExtArgs> | null
      created_users: Prisma.$UserPayload<ExtArgs>[]
      athletes: Prisma.$AthletePayload<ExtArgs>[]
      registrations: Prisma.$RegistrationPayload<ExtArgs>[]
      payments: Prisma.$PaymentPayload<ExtArgs>[]
      assigned_heats: Prisma.$RaceHeatPayload<ExtArgs>[]
      recorded_results: Prisma.$RaceResultPayload<ExtArgs>[]
      notifications: Prisma.$NotificationPayload<ExtArgs>[]
      sent_notifications: Prisma.$NotificationPayload<ExtArgs>[]
      verified_athletes: Prisma.$AthletePayload<ExtArgs>[]
      verified_docs: Prisma.$AthleteDocumentPayload<ExtArgs>[]
      verified_payments: Prisma.$PaymentPayload<ExtArgs>[]
      curated_books: Prisma.$EventBookPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      username: string | null
      email: string
      password_hash: string
      role: $Enums.Role
      institution: string | null
      is_active: boolean
      created_by: string | null
      created_at: Date
      updated_at: Date
    }, ExtArgs["result"]["user"]>
    composites: {}
  }

  type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = $Result.GetResult<Prisma.$UserPayload, S>

  type UserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UserCountAggregateInputType | true
    }

  export interface UserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['User'], meta: { name: 'User' } }
    /**
     * Find zero or one User that matches the filter.
     * @param {UserFindUniqueArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserFindUniqueArgs>(args: SelectSubset<T, UserFindUniqueArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one User that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserFindUniqueOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(args: SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserFindFirstArgs>(args?: SelectSubset<T, UserFindFirstArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(args?: SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.user.findMany()
     * 
     * // Get first 10 Users
     * const users = await prisma.user.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userWithIdOnly = await prisma.user.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserFindManyArgs>(args?: SelectSubset<T, UserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a User.
     * @param {UserCreateArgs} args - Arguments to create a User.
     * @example
     * // Create one User
     * const User = await prisma.user.create({
     *   data: {
     *     // ... data to create a User
     *   }
     * })
     * 
     */
    create<T extends UserCreateArgs>(args: SelectSubset<T, UserCreateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Users.
     * @param {UserCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserCreateManyArgs>(args?: SelectSubset<T, UserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Users and returns the data saved in the database.
     * @param {UserCreateManyAndReturnArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Users and only return the `id`
     * const userWithIdOnly = await prisma.user.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UserCreateManyAndReturnArgs>(args?: SelectSubset<T, UserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a User.
     * @param {UserDeleteArgs} args - Arguments to delete one User.
     * @example
     * // Delete one User
     * const User = await prisma.user.delete({
     *   where: {
     *     // ... filter to delete one User
     *   }
     * })
     * 
     */
    delete<T extends UserDeleteArgs>(args: SelectSubset<T, UserDeleteArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one User.
     * @param {UserUpdateArgs} args - Arguments to update one User.
     * @example
     * // Update one User
     * const user = await prisma.user.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserUpdateArgs>(args: SelectSubset<T, UserUpdateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Users.
     * @param {UserDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.user.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserDeleteManyArgs>(args?: SelectSubset<T, UserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserUpdateManyArgs>(args: SelectSubset<T, UserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users and returns the data updated in the database.
     * @param {UserUpdateManyAndReturnArgs} args - Arguments to update many Users.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Users and only return the `id`
     * const userWithIdOnly = await prisma.user.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends UserUpdateManyAndReturnArgs>(args: SelectSubset<T, UserUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one User.
     * @param {UserUpsertArgs} args - Arguments to update or create a User.
     * @example
     * // Update or create a User
     * const user = await prisma.user.upsert({
     *   create: {
     *     // ... data to create a User
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User we want to update
     *   }
     * })
     */
    upsert<T extends UserUpsertArgs>(args: SelectSubset<T, UserUpsertArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.user.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
    **/
    count<T extends UserCountArgs>(
      args?: Subset<T, UserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UserAggregateArgs>(args: Subset<T, UserAggregateArgs>): Prisma.PrismaPromise<GetUserAggregateType<T>>

    /**
     * Group by User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends UserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserGroupByArgs['orderBy'] }
        : { orderBy?: UserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the User model
   */
  readonly fields: UserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for User.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    creator<T extends User$creatorArgs<ExtArgs> = {}>(args?: Subset<T, User$creatorArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    created_users<T extends User$created_usersArgs<ExtArgs> = {}>(args?: Subset<T, User$created_usersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    athletes<T extends User$athletesArgs<ExtArgs> = {}>(args?: Subset<T, User$athletesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    registrations<T extends User$registrationsArgs<ExtArgs> = {}>(args?: Subset<T, User$registrationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    payments<T extends User$paymentsArgs<ExtArgs> = {}>(args?: Subset<T, User$paymentsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    assigned_heats<T extends User$assigned_heatsArgs<ExtArgs> = {}>(args?: Subset<T, User$assigned_heatsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    recorded_results<T extends User$recorded_resultsArgs<ExtArgs> = {}>(args?: Subset<T, User$recorded_resultsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    notifications<T extends User$notificationsArgs<ExtArgs> = {}>(args?: Subset<T, User$notificationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    sent_notifications<T extends User$sent_notificationsArgs<ExtArgs> = {}>(args?: Subset<T, User$sent_notificationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    verified_athletes<T extends User$verified_athletesArgs<ExtArgs> = {}>(args?: Subset<T, User$verified_athletesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    verified_docs<T extends User$verified_docsArgs<ExtArgs> = {}>(args?: Subset<T, User$verified_docsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    verified_payments<T extends User$verified_paymentsArgs<ExtArgs> = {}>(args?: Subset<T, User$verified_paymentsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    curated_books<T extends User$curated_booksArgs<ExtArgs> = {}>(args?: Subset<T, User$curated_booksArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the User model
   */
  interface UserFieldRefs {
    readonly id: FieldRef<"User", 'String'>
    readonly name: FieldRef<"User", 'String'>
    readonly username: FieldRef<"User", 'String'>
    readonly email: FieldRef<"User", 'String'>
    readonly password_hash: FieldRef<"User", 'String'>
    readonly role: FieldRef<"User", 'Role'>
    readonly institution: FieldRef<"User", 'String'>
    readonly is_active: FieldRef<"User", 'Boolean'>
    readonly created_by: FieldRef<"User", 'String'>
    readonly created_at: FieldRef<"User", 'DateTime'>
    readonly updated_at: FieldRef<"User", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * User findUnique
   */
  export type UserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findUniqueOrThrow
   */
  export type UserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findFirst
   */
  export type UserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findFirstOrThrow
   */
  export type UserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findMany
   */
  export type UserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which Users to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User create
   */
  export type UserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to create a User.
     */
    data: XOR<UserCreateInput, UserUncheckedCreateInput>
  }

  /**
   * User createMany
   */
  export type UserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User createManyAndReturn
   */
  export type UserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * User update
   */
  export type UserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to update a User.
     */
    data: XOR<UserUpdateInput, UserUncheckedUpdateInput>
    /**
     * Choose, which User to update.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User updateMany
   */
  export type UserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
  }

  /**
   * User updateManyAndReturn
   */
  export type UserUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * User upsert
   */
  export type UserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The filter to search for the User to update in case it exists.
     */
    where: UserWhereUniqueInput
    /**
     * In case the User found by the `where` argument doesn't exist, create a new User with this data.
     */
    create: XOR<UserCreateInput, UserUncheckedCreateInput>
    /**
     * In case the User was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserUpdateInput, UserUncheckedUpdateInput>
  }

  /**
   * User delete
   */
  export type UserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter which User to delete.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User deleteMany
   */
  export type UserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Users to delete
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to delete.
     */
    limit?: number
  }

  /**
   * User.creator
   */
  export type User$creatorArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * User.created_users
   */
  export type User$created_usersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    cursor?: UserWhereUniqueInput
    take?: number
    skip?: number
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User.athletes
   */
  export type User$athletesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    where?: AthleteWhereInput
    orderBy?: AthleteOrderByWithRelationInput | AthleteOrderByWithRelationInput[]
    cursor?: AthleteWhereUniqueInput
    take?: number
    skip?: number
    distinct?: AthleteScalarFieldEnum | AthleteScalarFieldEnum[]
  }

  /**
   * User.registrations
   */
  export type User$registrationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    where?: RegistrationWhereInput
    orderBy?: RegistrationOrderByWithRelationInput | RegistrationOrderByWithRelationInput[]
    cursor?: RegistrationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RegistrationScalarFieldEnum | RegistrationScalarFieldEnum[]
  }

  /**
   * User.payments
   */
  export type User$paymentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    where?: PaymentWhereInput
    orderBy?: PaymentOrderByWithRelationInput | PaymentOrderByWithRelationInput[]
    cursor?: PaymentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: PaymentScalarFieldEnum | PaymentScalarFieldEnum[]
  }

  /**
   * User.assigned_heats
   */
  export type User$assigned_heatsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    where?: RaceHeatWhereInput
    orderBy?: RaceHeatOrderByWithRelationInput | RaceHeatOrderByWithRelationInput[]
    cursor?: RaceHeatWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RaceHeatScalarFieldEnum | RaceHeatScalarFieldEnum[]
  }

  /**
   * User.recorded_results
   */
  export type User$recorded_resultsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    where?: RaceResultWhereInput
    orderBy?: RaceResultOrderByWithRelationInput | RaceResultOrderByWithRelationInput[]
    cursor?: RaceResultWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RaceResultScalarFieldEnum | RaceResultScalarFieldEnum[]
  }

  /**
   * User.notifications
   */
  export type User$notificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    cursor?: NotificationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * User.sent_notifications
   */
  export type User$sent_notificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    cursor?: NotificationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * User.verified_athletes
   */
  export type User$verified_athletesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    where?: AthleteWhereInput
    orderBy?: AthleteOrderByWithRelationInput | AthleteOrderByWithRelationInput[]
    cursor?: AthleteWhereUniqueInput
    take?: number
    skip?: number
    distinct?: AthleteScalarFieldEnum | AthleteScalarFieldEnum[]
  }

  /**
   * User.verified_docs
   */
  export type User$verified_docsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    where?: AthleteDocumentWhereInput
    orderBy?: AthleteDocumentOrderByWithRelationInput | AthleteDocumentOrderByWithRelationInput[]
    cursor?: AthleteDocumentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: AthleteDocumentScalarFieldEnum | AthleteDocumentScalarFieldEnum[]
  }

  /**
   * User.verified_payments
   */
  export type User$verified_paymentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    where?: PaymentWhereInput
    orderBy?: PaymentOrderByWithRelationInput | PaymentOrderByWithRelationInput[]
    cursor?: PaymentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: PaymentScalarFieldEnum | PaymentScalarFieldEnum[]
  }

  /**
   * User.curated_books
   */
  export type User$curated_booksArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    where?: EventBookWhereInput
    orderBy?: EventBookOrderByWithRelationInput | EventBookOrderByWithRelationInput[]
    cursor?: EventBookWhereUniqueInput
    take?: number
    skip?: number
    distinct?: EventBookScalarFieldEnum | EventBookScalarFieldEnum[]
  }

  /**
   * User without action
   */
  export type UserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
  }


  /**
   * Model AthleteDocument
   */

  export type AggregateAthleteDocument = {
    _count: AthleteDocumentCountAggregateOutputType | null
    _min: AthleteDocumentMinAggregateOutputType | null
    _max: AthleteDocumentMaxAggregateOutputType | null
  }

  export type AthleteDocumentMinAggregateOutputType = {
    id: string | null
    athlete_id: string | null
    doc_type: $Enums.DocType | null
    file_path: string | null
    file_name: string | null
    status: $Enums.DocStatus | null
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    uploaded_at: Date | null
  }

  export type AthleteDocumentMaxAggregateOutputType = {
    id: string | null
    athlete_id: string | null
    doc_type: $Enums.DocType | null
    file_path: string | null
    file_name: string | null
    status: $Enums.DocStatus | null
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    uploaded_at: Date | null
  }

  export type AthleteDocumentCountAggregateOutputType = {
    id: number
    athlete_id: number
    doc_type: number
    file_path: number
    file_name: number
    status: number
    rejection_reason: number
    verified_by: number
    verified_at: number
    uploaded_at: number
    _all: number
  }


  export type AthleteDocumentMinAggregateInputType = {
    id?: true
    athlete_id?: true
    doc_type?: true
    file_path?: true
    file_name?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    uploaded_at?: true
  }

  export type AthleteDocumentMaxAggregateInputType = {
    id?: true
    athlete_id?: true
    doc_type?: true
    file_path?: true
    file_name?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    uploaded_at?: true
  }

  export type AthleteDocumentCountAggregateInputType = {
    id?: true
    athlete_id?: true
    doc_type?: true
    file_path?: true
    file_name?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    uploaded_at?: true
    _all?: true
  }

  export type AthleteDocumentAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AthleteDocument to aggregate.
     */
    where?: AthleteDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AthleteDocuments to fetch.
     */
    orderBy?: AthleteDocumentOrderByWithRelationInput | AthleteDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AthleteDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AthleteDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AthleteDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned AthleteDocuments
    **/
    _count?: true | AthleteDocumentCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AthleteDocumentMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AthleteDocumentMaxAggregateInputType
  }

  export type GetAthleteDocumentAggregateType<T extends AthleteDocumentAggregateArgs> = {
        [P in keyof T & keyof AggregateAthleteDocument]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAthleteDocument[P]>
      : GetScalarType<T[P], AggregateAthleteDocument[P]>
  }




  export type AthleteDocumentGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AthleteDocumentWhereInput
    orderBy?: AthleteDocumentOrderByWithAggregationInput | AthleteDocumentOrderByWithAggregationInput[]
    by: AthleteDocumentScalarFieldEnum[] | AthleteDocumentScalarFieldEnum
    having?: AthleteDocumentScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AthleteDocumentCountAggregateInputType | true
    _min?: AthleteDocumentMinAggregateInputType
    _max?: AthleteDocumentMaxAggregateInputType
  }

  export type AthleteDocumentGroupByOutputType = {
    id: string
    athlete_id: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status: $Enums.DocStatus
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    uploaded_at: Date
    _count: AthleteDocumentCountAggregateOutputType | null
    _min: AthleteDocumentMinAggregateOutputType | null
    _max: AthleteDocumentMaxAggregateOutputType | null
  }

  type GetAthleteDocumentGroupByPayload<T extends AthleteDocumentGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AthleteDocumentGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AthleteDocumentGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AthleteDocumentGroupByOutputType[P]>
            : GetScalarType<T[P], AthleteDocumentGroupByOutputType[P]>
        }
      >
    >


  export type AthleteDocumentSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    athlete_id?: boolean
    doc_type?: boolean
    file_path?: boolean
    file_name?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    uploaded_at?: boolean
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    verifier?: boolean | AthleteDocument$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["athleteDocument"]>

  export type AthleteDocumentSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    athlete_id?: boolean
    doc_type?: boolean
    file_path?: boolean
    file_name?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    uploaded_at?: boolean
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    verifier?: boolean | AthleteDocument$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["athleteDocument"]>

  export type AthleteDocumentSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    athlete_id?: boolean
    doc_type?: boolean
    file_path?: boolean
    file_name?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    uploaded_at?: boolean
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    verifier?: boolean | AthleteDocument$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["athleteDocument"]>

  export type AthleteDocumentSelectScalar = {
    id?: boolean
    athlete_id?: boolean
    doc_type?: boolean
    file_path?: boolean
    file_name?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    uploaded_at?: boolean
  }

  export type AthleteDocumentOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "athlete_id" | "doc_type" | "file_path" | "file_name" | "status" | "rejection_reason" | "verified_by" | "verified_at" | "uploaded_at", ExtArgs["result"]["athleteDocument"]>
  export type AthleteDocumentInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    verifier?: boolean | AthleteDocument$verifierArgs<ExtArgs>
  }
  export type AthleteDocumentIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    verifier?: boolean | AthleteDocument$verifierArgs<ExtArgs>
  }
  export type AthleteDocumentIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    verifier?: boolean | AthleteDocument$verifierArgs<ExtArgs>
  }

  export type $AthleteDocumentPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "AthleteDocument"
    objects: {
      athlete: Prisma.$AthletePayload<ExtArgs>
      verifier: Prisma.$UserPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      athlete_id: string
      doc_type: $Enums.DocType
      file_path: string
      file_name: string
      status: $Enums.DocStatus
      rejection_reason: string | null
      verified_by: string | null
      verified_at: Date | null
      uploaded_at: Date
    }, ExtArgs["result"]["athleteDocument"]>
    composites: {}
  }

  type AthleteDocumentGetPayload<S extends boolean | null | undefined | AthleteDocumentDefaultArgs> = $Result.GetResult<Prisma.$AthleteDocumentPayload, S>

  type AthleteDocumentCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<AthleteDocumentFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: AthleteDocumentCountAggregateInputType | true
    }

  export interface AthleteDocumentDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['AthleteDocument'], meta: { name: 'AthleteDocument' } }
    /**
     * Find zero or one AthleteDocument that matches the filter.
     * @param {AthleteDocumentFindUniqueArgs} args - Arguments to find a AthleteDocument
     * @example
     * // Get one AthleteDocument
     * const athleteDocument = await prisma.athleteDocument.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AthleteDocumentFindUniqueArgs>(args: SelectSubset<T, AthleteDocumentFindUniqueArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one AthleteDocument that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {AthleteDocumentFindUniqueOrThrowArgs} args - Arguments to find a AthleteDocument
     * @example
     * // Get one AthleteDocument
     * const athleteDocument = await prisma.athleteDocument.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AthleteDocumentFindUniqueOrThrowArgs>(args: SelectSubset<T, AthleteDocumentFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AthleteDocument that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteDocumentFindFirstArgs} args - Arguments to find a AthleteDocument
     * @example
     * // Get one AthleteDocument
     * const athleteDocument = await prisma.athleteDocument.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AthleteDocumentFindFirstArgs>(args?: SelectSubset<T, AthleteDocumentFindFirstArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AthleteDocument that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteDocumentFindFirstOrThrowArgs} args - Arguments to find a AthleteDocument
     * @example
     * // Get one AthleteDocument
     * const athleteDocument = await prisma.athleteDocument.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AthleteDocumentFindFirstOrThrowArgs>(args?: SelectSubset<T, AthleteDocumentFindFirstOrThrowArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more AthleteDocuments that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteDocumentFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all AthleteDocuments
     * const athleteDocuments = await prisma.athleteDocument.findMany()
     * 
     * // Get first 10 AthleteDocuments
     * const athleteDocuments = await prisma.athleteDocument.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const athleteDocumentWithIdOnly = await prisma.athleteDocument.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AthleteDocumentFindManyArgs>(args?: SelectSubset<T, AthleteDocumentFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a AthleteDocument.
     * @param {AthleteDocumentCreateArgs} args - Arguments to create a AthleteDocument.
     * @example
     * // Create one AthleteDocument
     * const AthleteDocument = await prisma.athleteDocument.create({
     *   data: {
     *     // ... data to create a AthleteDocument
     *   }
     * })
     * 
     */
    create<T extends AthleteDocumentCreateArgs>(args: SelectSubset<T, AthleteDocumentCreateArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many AthleteDocuments.
     * @param {AthleteDocumentCreateManyArgs} args - Arguments to create many AthleteDocuments.
     * @example
     * // Create many AthleteDocuments
     * const athleteDocument = await prisma.athleteDocument.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AthleteDocumentCreateManyArgs>(args?: SelectSubset<T, AthleteDocumentCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many AthleteDocuments and returns the data saved in the database.
     * @param {AthleteDocumentCreateManyAndReturnArgs} args - Arguments to create many AthleteDocuments.
     * @example
     * // Create many AthleteDocuments
     * const athleteDocument = await prisma.athleteDocument.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many AthleteDocuments and only return the `id`
     * const athleteDocumentWithIdOnly = await prisma.athleteDocument.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends AthleteDocumentCreateManyAndReturnArgs>(args?: SelectSubset<T, AthleteDocumentCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a AthleteDocument.
     * @param {AthleteDocumentDeleteArgs} args - Arguments to delete one AthleteDocument.
     * @example
     * // Delete one AthleteDocument
     * const AthleteDocument = await prisma.athleteDocument.delete({
     *   where: {
     *     // ... filter to delete one AthleteDocument
     *   }
     * })
     * 
     */
    delete<T extends AthleteDocumentDeleteArgs>(args: SelectSubset<T, AthleteDocumentDeleteArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one AthleteDocument.
     * @param {AthleteDocumentUpdateArgs} args - Arguments to update one AthleteDocument.
     * @example
     * // Update one AthleteDocument
     * const athleteDocument = await prisma.athleteDocument.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AthleteDocumentUpdateArgs>(args: SelectSubset<T, AthleteDocumentUpdateArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more AthleteDocuments.
     * @param {AthleteDocumentDeleteManyArgs} args - Arguments to filter AthleteDocuments to delete.
     * @example
     * // Delete a few AthleteDocuments
     * const { count } = await prisma.athleteDocument.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AthleteDocumentDeleteManyArgs>(args?: SelectSubset<T, AthleteDocumentDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AthleteDocuments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteDocumentUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many AthleteDocuments
     * const athleteDocument = await prisma.athleteDocument.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AthleteDocumentUpdateManyArgs>(args: SelectSubset<T, AthleteDocumentUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AthleteDocuments and returns the data updated in the database.
     * @param {AthleteDocumentUpdateManyAndReturnArgs} args - Arguments to update many AthleteDocuments.
     * @example
     * // Update many AthleteDocuments
     * const athleteDocument = await prisma.athleteDocument.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more AthleteDocuments and only return the `id`
     * const athleteDocumentWithIdOnly = await prisma.athleteDocument.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends AthleteDocumentUpdateManyAndReturnArgs>(args: SelectSubset<T, AthleteDocumentUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one AthleteDocument.
     * @param {AthleteDocumentUpsertArgs} args - Arguments to update or create a AthleteDocument.
     * @example
     * // Update or create a AthleteDocument
     * const athleteDocument = await prisma.athleteDocument.upsert({
     *   create: {
     *     // ... data to create a AthleteDocument
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the AthleteDocument we want to update
     *   }
     * })
     */
    upsert<T extends AthleteDocumentUpsertArgs>(args: SelectSubset<T, AthleteDocumentUpsertArgs<ExtArgs>>): Prisma__AthleteDocumentClient<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of AthleteDocuments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteDocumentCountArgs} args - Arguments to filter AthleteDocuments to count.
     * @example
     * // Count the number of AthleteDocuments
     * const count = await prisma.athleteDocument.count({
     *   where: {
     *     // ... the filter for the AthleteDocuments we want to count
     *   }
     * })
    **/
    count<T extends AthleteDocumentCountArgs>(
      args?: Subset<T, AthleteDocumentCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AthleteDocumentCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a AthleteDocument.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteDocumentAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends AthleteDocumentAggregateArgs>(args: Subset<T, AthleteDocumentAggregateArgs>): Prisma.PrismaPromise<GetAthleteDocumentAggregateType<T>>

    /**
     * Group by AthleteDocument.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteDocumentGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends AthleteDocumentGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AthleteDocumentGroupByArgs['orderBy'] }
        : { orderBy?: AthleteDocumentGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, AthleteDocumentGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAthleteDocumentGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the AthleteDocument model
   */
  readonly fields: AthleteDocumentFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for AthleteDocument.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AthleteDocumentClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    athlete<T extends AthleteDefaultArgs<ExtArgs> = {}>(args?: Subset<T, AthleteDefaultArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    verifier<T extends AthleteDocument$verifierArgs<ExtArgs> = {}>(args?: Subset<T, AthleteDocument$verifierArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the AthleteDocument model
   */
  interface AthleteDocumentFieldRefs {
    readonly id: FieldRef<"AthleteDocument", 'String'>
    readonly athlete_id: FieldRef<"AthleteDocument", 'String'>
    readonly doc_type: FieldRef<"AthleteDocument", 'DocType'>
    readonly file_path: FieldRef<"AthleteDocument", 'String'>
    readonly file_name: FieldRef<"AthleteDocument", 'String'>
    readonly status: FieldRef<"AthleteDocument", 'DocStatus'>
    readonly rejection_reason: FieldRef<"AthleteDocument", 'String'>
    readonly verified_by: FieldRef<"AthleteDocument", 'String'>
    readonly verified_at: FieldRef<"AthleteDocument", 'DateTime'>
    readonly uploaded_at: FieldRef<"AthleteDocument", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * AthleteDocument findUnique
   */
  export type AthleteDocumentFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * Filter, which AthleteDocument to fetch.
     */
    where: AthleteDocumentWhereUniqueInput
  }

  /**
   * AthleteDocument findUniqueOrThrow
   */
  export type AthleteDocumentFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * Filter, which AthleteDocument to fetch.
     */
    where: AthleteDocumentWhereUniqueInput
  }

  /**
   * AthleteDocument findFirst
   */
  export type AthleteDocumentFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * Filter, which AthleteDocument to fetch.
     */
    where?: AthleteDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AthleteDocuments to fetch.
     */
    orderBy?: AthleteDocumentOrderByWithRelationInput | AthleteDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AthleteDocuments.
     */
    cursor?: AthleteDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AthleteDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AthleteDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AthleteDocuments.
     */
    distinct?: AthleteDocumentScalarFieldEnum | AthleteDocumentScalarFieldEnum[]
  }

  /**
   * AthleteDocument findFirstOrThrow
   */
  export type AthleteDocumentFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * Filter, which AthleteDocument to fetch.
     */
    where?: AthleteDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AthleteDocuments to fetch.
     */
    orderBy?: AthleteDocumentOrderByWithRelationInput | AthleteDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AthleteDocuments.
     */
    cursor?: AthleteDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AthleteDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AthleteDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AthleteDocuments.
     */
    distinct?: AthleteDocumentScalarFieldEnum | AthleteDocumentScalarFieldEnum[]
  }

  /**
   * AthleteDocument findMany
   */
  export type AthleteDocumentFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * Filter, which AthleteDocuments to fetch.
     */
    where?: AthleteDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AthleteDocuments to fetch.
     */
    orderBy?: AthleteDocumentOrderByWithRelationInput | AthleteDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing AthleteDocuments.
     */
    cursor?: AthleteDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AthleteDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AthleteDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AthleteDocuments.
     */
    distinct?: AthleteDocumentScalarFieldEnum | AthleteDocumentScalarFieldEnum[]
  }

  /**
   * AthleteDocument create
   */
  export type AthleteDocumentCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * The data needed to create a AthleteDocument.
     */
    data: XOR<AthleteDocumentCreateInput, AthleteDocumentUncheckedCreateInput>
  }

  /**
   * AthleteDocument createMany
   */
  export type AthleteDocumentCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many AthleteDocuments.
     */
    data: AthleteDocumentCreateManyInput | AthleteDocumentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AthleteDocument createManyAndReturn
   */
  export type AthleteDocumentCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * The data used to create many AthleteDocuments.
     */
    data: AthleteDocumentCreateManyInput | AthleteDocumentCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * AthleteDocument update
   */
  export type AthleteDocumentUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * The data needed to update a AthleteDocument.
     */
    data: XOR<AthleteDocumentUpdateInput, AthleteDocumentUncheckedUpdateInput>
    /**
     * Choose, which AthleteDocument to update.
     */
    where: AthleteDocumentWhereUniqueInput
  }

  /**
   * AthleteDocument updateMany
   */
  export type AthleteDocumentUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update AthleteDocuments.
     */
    data: XOR<AthleteDocumentUpdateManyMutationInput, AthleteDocumentUncheckedUpdateManyInput>
    /**
     * Filter which AthleteDocuments to update
     */
    where?: AthleteDocumentWhereInput
    /**
     * Limit how many AthleteDocuments to update.
     */
    limit?: number
  }

  /**
   * AthleteDocument updateManyAndReturn
   */
  export type AthleteDocumentUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * The data used to update AthleteDocuments.
     */
    data: XOR<AthleteDocumentUpdateManyMutationInput, AthleteDocumentUncheckedUpdateManyInput>
    /**
     * Filter which AthleteDocuments to update
     */
    where?: AthleteDocumentWhereInput
    /**
     * Limit how many AthleteDocuments to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * AthleteDocument upsert
   */
  export type AthleteDocumentUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * The filter to search for the AthleteDocument to update in case it exists.
     */
    where: AthleteDocumentWhereUniqueInput
    /**
     * In case the AthleteDocument found by the `where` argument doesn't exist, create a new AthleteDocument with this data.
     */
    create: XOR<AthleteDocumentCreateInput, AthleteDocumentUncheckedCreateInput>
    /**
     * In case the AthleteDocument was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AthleteDocumentUpdateInput, AthleteDocumentUncheckedUpdateInput>
  }

  /**
   * AthleteDocument delete
   */
  export type AthleteDocumentDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    /**
     * Filter which AthleteDocument to delete.
     */
    where: AthleteDocumentWhereUniqueInput
  }

  /**
   * AthleteDocument deleteMany
   */
  export type AthleteDocumentDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AthleteDocuments to delete
     */
    where?: AthleteDocumentWhereInput
    /**
     * Limit how many AthleteDocuments to delete.
     */
    limit?: number
  }

  /**
   * AthleteDocument.verifier
   */
  export type AthleteDocument$verifierArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * AthleteDocument without action
   */
  export type AthleteDocumentDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
  }


  /**
   * Model SwimmingCategory
   */

  export type AggregateSwimmingCategory = {
    _count: SwimmingCategoryCountAggregateOutputType | null
    _avg: SwimmingCategoryAvgAggregateOutputType | null
    _sum: SwimmingCategorySumAggregateOutputType | null
    _min: SwimmingCategoryMinAggregateOutputType | null
    _max: SwimmingCategoryMaxAggregateOutputType | null
  }

  export type SwimmingCategoryAvgAggregateOutputType = {
    distance_meters: number | null
    registration_fee: Decimal | null
    max_participants: number | null
  }

  export type SwimmingCategorySumAggregateOutputType = {
    distance_meters: number | null
    registration_fee: Decimal | null
    max_participants: number | null
  }

  export type SwimmingCategoryMinAggregateOutputType = {
    id: string | null
    name: string | null
    stroke: string | null
    distance_meters: number | null
    gender: $Enums.Gender | null
    registration_fee: Decimal | null
    max_participants: number | null
    result_visible: boolean | null
    created_at: Date | null
  }

  export type SwimmingCategoryMaxAggregateOutputType = {
    id: string | null
    name: string | null
    stroke: string | null
    distance_meters: number | null
    gender: $Enums.Gender | null
    registration_fee: Decimal | null
    max_participants: number | null
    result_visible: boolean | null
    created_at: Date | null
  }

  export type SwimmingCategoryCountAggregateOutputType = {
    id: number
    name: number
    stroke: number
    distance_meters: number
    gender: number
    registration_fee: number
    max_participants: number
    result_visible: number
    created_at: number
    _all: number
  }


  export type SwimmingCategoryAvgAggregateInputType = {
    distance_meters?: true
    registration_fee?: true
    max_participants?: true
  }

  export type SwimmingCategorySumAggregateInputType = {
    distance_meters?: true
    registration_fee?: true
    max_participants?: true
  }

  export type SwimmingCategoryMinAggregateInputType = {
    id?: true
    name?: true
    stroke?: true
    distance_meters?: true
    gender?: true
    registration_fee?: true
    max_participants?: true
    result_visible?: true
    created_at?: true
  }

  export type SwimmingCategoryMaxAggregateInputType = {
    id?: true
    name?: true
    stroke?: true
    distance_meters?: true
    gender?: true
    registration_fee?: true
    max_participants?: true
    result_visible?: true
    created_at?: true
  }

  export type SwimmingCategoryCountAggregateInputType = {
    id?: true
    name?: true
    stroke?: true
    distance_meters?: true
    gender?: true
    registration_fee?: true
    max_participants?: true
    result_visible?: true
    created_at?: true
    _all?: true
  }

  export type SwimmingCategoryAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SwimmingCategory to aggregate.
     */
    where?: SwimmingCategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SwimmingCategories to fetch.
     */
    orderBy?: SwimmingCategoryOrderByWithRelationInput | SwimmingCategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SwimmingCategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SwimmingCategories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SwimmingCategories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned SwimmingCategories
    **/
    _count?: true | SwimmingCategoryCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: SwimmingCategoryAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: SwimmingCategorySumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SwimmingCategoryMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SwimmingCategoryMaxAggregateInputType
  }

  export type GetSwimmingCategoryAggregateType<T extends SwimmingCategoryAggregateArgs> = {
        [P in keyof T & keyof AggregateSwimmingCategory]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSwimmingCategory[P]>
      : GetScalarType<T[P], AggregateSwimmingCategory[P]>
  }




  export type SwimmingCategoryGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SwimmingCategoryWhereInput
    orderBy?: SwimmingCategoryOrderByWithAggregationInput | SwimmingCategoryOrderByWithAggregationInput[]
    by: SwimmingCategoryScalarFieldEnum[] | SwimmingCategoryScalarFieldEnum
    having?: SwimmingCategoryScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SwimmingCategoryCountAggregateInputType | true
    _avg?: SwimmingCategoryAvgAggregateInputType
    _sum?: SwimmingCategorySumAggregateInputType
    _min?: SwimmingCategoryMinAggregateInputType
    _max?: SwimmingCategoryMaxAggregateInputType
  }

  export type SwimmingCategoryGroupByOutputType = {
    id: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal
    max_participants: number | null
    result_visible: boolean
    created_at: Date
    _count: SwimmingCategoryCountAggregateOutputType | null
    _avg: SwimmingCategoryAvgAggregateOutputType | null
    _sum: SwimmingCategorySumAggregateOutputType | null
    _min: SwimmingCategoryMinAggregateOutputType | null
    _max: SwimmingCategoryMaxAggregateOutputType | null
  }

  type GetSwimmingCategoryGroupByPayload<T extends SwimmingCategoryGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SwimmingCategoryGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SwimmingCategoryGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SwimmingCategoryGroupByOutputType[P]>
            : GetScalarType<T[P], SwimmingCategoryGroupByOutputType[P]>
        }
      >
    >


  export type SwimmingCategorySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    stroke?: boolean
    distance_meters?: boolean
    gender?: boolean
    registration_fee?: boolean
    max_participants?: boolean
    result_visible?: boolean
    created_at?: boolean
    registrations?: boolean | SwimmingCategory$registrationsArgs<ExtArgs>
    race_heats?: boolean | SwimmingCategory$race_heatsArgs<ExtArgs>
    event_books?: boolean | SwimmingCategory$event_booksArgs<ExtArgs>
    _count?: boolean | SwimmingCategoryCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["swimmingCategory"]>

  export type SwimmingCategorySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    stroke?: boolean
    distance_meters?: boolean
    gender?: boolean
    registration_fee?: boolean
    max_participants?: boolean
    result_visible?: boolean
    created_at?: boolean
  }, ExtArgs["result"]["swimmingCategory"]>

  export type SwimmingCategorySelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    stroke?: boolean
    distance_meters?: boolean
    gender?: boolean
    registration_fee?: boolean
    max_participants?: boolean
    result_visible?: boolean
    created_at?: boolean
  }, ExtArgs["result"]["swimmingCategory"]>

  export type SwimmingCategorySelectScalar = {
    id?: boolean
    name?: boolean
    stroke?: boolean
    distance_meters?: boolean
    gender?: boolean
    registration_fee?: boolean
    max_participants?: boolean
    result_visible?: boolean
    created_at?: boolean
  }

  export type SwimmingCategoryOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "name" | "stroke" | "distance_meters" | "gender" | "registration_fee" | "max_participants" | "result_visible" | "created_at", ExtArgs["result"]["swimmingCategory"]>
  export type SwimmingCategoryInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    registrations?: boolean | SwimmingCategory$registrationsArgs<ExtArgs>
    race_heats?: boolean | SwimmingCategory$race_heatsArgs<ExtArgs>
    event_books?: boolean | SwimmingCategory$event_booksArgs<ExtArgs>
    _count?: boolean | SwimmingCategoryCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type SwimmingCategoryIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type SwimmingCategoryIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $SwimmingCategoryPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "SwimmingCategory"
    objects: {
      registrations: Prisma.$RegistrationPayload<ExtArgs>[]
      race_heats: Prisma.$RaceHeatPayload<ExtArgs>[]
      event_books: Prisma.$EventBookPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      stroke: string
      distance_meters: number
      gender: $Enums.Gender
      registration_fee: Prisma.Decimal
      max_participants: number | null
      result_visible: boolean
      created_at: Date
    }, ExtArgs["result"]["swimmingCategory"]>
    composites: {}
  }

  type SwimmingCategoryGetPayload<S extends boolean | null | undefined | SwimmingCategoryDefaultArgs> = $Result.GetResult<Prisma.$SwimmingCategoryPayload, S>

  type SwimmingCategoryCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SwimmingCategoryFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SwimmingCategoryCountAggregateInputType | true
    }

  export interface SwimmingCategoryDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['SwimmingCategory'], meta: { name: 'SwimmingCategory' } }
    /**
     * Find zero or one SwimmingCategory that matches the filter.
     * @param {SwimmingCategoryFindUniqueArgs} args - Arguments to find a SwimmingCategory
     * @example
     * // Get one SwimmingCategory
     * const swimmingCategory = await prisma.swimmingCategory.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SwimmingCategoryFindUniqueArgs>(args: SelectSubset<T, SwimmingCategoryFindUniqueArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one SwimmingCategory that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SwimmingCategoryFindUniqueOrThrowArgs} args - Arguments to find a SwimmingCategory
     * @example
     * // Get one SwimmingCategory
     * const swimmingCategory = await prisma.swimmingCategory.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SwimmingCategoryFindUniqueOrThrowArgs>(args: SelectSubset<T, SwimmingCategoryFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SwimmingCategory that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SwimmingCategoryFindFirstArgs} args - Arguments to find a SwimmingCategory
     * @example
     * // Get one SwimmingCategory
     * const swimmingCategory = await prisma.swimmingCategory.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SwimmingCategoryFindFirstArgs>(args?: SelectSubset<T, SwimmingCategoryFindFirstArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SwimmingCategory that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SwimmingCategoryFindFirstOrThrowArgs} args - Arguments to find a SwimmingCategory
     * @example
     * // Get one SwimmingCategory
     * const swimmingCategory = await prisma.swimmingCategory.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SwimmingCategoryFindFirstOrThrowArgs>(args?: SelectSubset<T, SwimmingCategoryFindFirstOrThrowArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more SwimmingCategories that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SwimmingCategoryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all SwimmingCategories
     * const swimmingCategories = await prisma.swimmingCategory.findMany()
     * 
     * // Get first 10 SwimmingCategories
     * const swimmingCategories = await prisma.swimmingCategory.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const swimmingCategoryWithIdOnly = await prisma.swimmingCategory.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SwimmingCategoryFindManyArgs>(args?: SelectSubset<T, SwimmingCategoryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a SwimmingCategory.
     * @param {SwimmingCategoryCreateArgs} args - Arguments to create a SwimmingCategory.
     * @example
     * // Create one SwimmingCategory
     * const SwimmingCategory = await prisma.swimmingCategory.create({
     *   data: {
     *     // ... data to create a SwimmingCategory
     *   }
     * })
     * 
     */
    create<T extends SwimmingCategoryCreateArgs>(args: SelectSubset<T, SwimmingCategoryCreateArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many SwimmingCategories.
     * @param {SwimmingCategoryCreateManyArgs} args - Arguments to create many SwimmingCategories.
     * @example
     * // Create many SwimmingCategories
     * const swimmingCategory = await prisma.swimmingCategory.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SwimmingCategoryCreateManyArgs>(args?: SelectSubset<T, SwimmingCategoryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many SwimmingCategories and returns the data saved in the database.
     * @param {SwimmingCategoryCreateManyAndReturnArgs} args - Arguments to create many SwimmingCategories.
     * @example
     * // Create many SwimmingCategories
     * const swimmingCategory = await prisma.swimmingCategory.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many SwimmingCategories and only return the `id`
     * const swimmingCategoryWithIdOnly = await prisma.swimmingCategory.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SwimmingCategoryCreateManyAndReturnArgs>(args?: SelectSubset<T, SwimmingCategoryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a SwimmingCategory.
     * @param {SwimmingCategoryDeleteArgs} args - Arguments to delete one SwimmingCategory.
     * @example
     * // Delete one SwimmingCategory
     * const SwimmingCategory = await prisma.swimmingCategory.delete({
     *   where: {
     *     // ... filter to delete one SwimmingCategory
     *   }
     * })
     * 
     */
    delete<T extends SwimmingCategoryDeleteArgs>(args: SelectSubset<T, SwimmingCategoryDeleteArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one SwimmingCategory.
     * @param {SwimmingCategoryUpdateArgs} args - Arguments to update one SwimmingCategory.
     * @example
     * // Update one SwimmingCategory
     * const swimmingCategory = await prisma.swimmingCategory.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SwimmingCategoryUpdateArgs>(args: SelectSubset<T, SwimmingCategoryUpdateArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more SwimmingCategories.
     * @param {SwimmingCategoryDeleteManyArgs} args - Arguments to filter SwimmingCategories to delete.
     * @example
     * // Delete a few SwimmingCategories
     * const { count } = await prisma.swimmingCategory.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SwimmingCategoryDeleteManyArgs>(args?: SelectSubset<T, SwimmingCategoryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SwimmingCategories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SwimmingCategoryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many SwimmingCategories
     * const swimmingCategory = await prisma.swimmingCategory.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SwimmingCategoryUpdateManyArgs>(args: SelectSubset<T, SwimmingCategoryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SwimmingCategories and returns the data updated in the database.
     * @param {SwimmingCategoryUpdateManyAndReturnArgs} args - Arguments to update many SwimmingCategories.
     * @example
     * // Update many SwimmingCategories
     * const swimmingCategory = await prisma.swimmingCategory.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more SwimmingCategories and only return the `id`
     * const swimmingCategoryWithIdOnly = await prisma.swimmingCategory.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends SwimmingCategoryUpdateManyAndReturnArgs>(args: SelectSubset<T, SwimmingCategoryUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one SwimmingCategory.
     * @param {SwimmingCategoryUpsertArgs} args - Arguments to update or create a SwimmingCategory.
     * @example
     * // Update or create a SwimmingCategory
     * const swimmingCategory = await prisma.swimmingCategory.upsert({
     *   create: {
     *     // ... data to create a SwimmingCategory
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the SwimmingCategory we want to update
     *   }
     * })
     */
    upsert<T extends SwimmingCategoryUpsertArgs>(args: SelectSubset<T, SwimmingCategoryUpsertArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of SwimmingCategories.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SwimmingCategoryCountArgs} args - Arguments to filter SwimmingCategories to count.
     * @example
     * // Count the number of SwimmingCategories
     * const count = await prisma.swimmingCategory.count({
     *   where: {
     *     // ... the filter for the SwimmingCategories we want to count
     *   }
     * })
    **/
    count<T extends SwimmingCategoryCountArgs>(
      args?: Subset<T, SwimmingCategoryCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SwimmingCategoryCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a SwimmingCategory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SwimmingCategoryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends SwimmingCategoryAggregateArgs>(args: Subset<T, SwimmingCategoryAggregateArgs>): Prisma.PrismaPromise<GetSwimmingCategoryAggregateType<T>>

    /**
     * Group by SwimmingCategory.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SwimmingCategoryGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends SwimmingCategoryGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SwimmingCategoryGroupByArgs['orderBy'] }
        : { orderBy?: SwimmingCategoryGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, SwimmingCategoryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSwimmingCategoryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the SwimmingCategory model
   */
  readonly fields: SwimmingCategoryFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for SwimmingCategory.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SwimmingCategoryClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    registrations<T extends SwimmingCategory$registrationsArgs<ExtArgs> = {}>(args?: Subset<T, SwimmingCategory$registrationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    race_heats<T extends SwimmingCategory$race_heatsArgs<ExtArgs> = {}>(args?: Subset<T, SwimmingCategory$race_heatsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    event_books<T extends SwimmingCategory$event_booksArgs<ExtArgs> = {}>(args?: Subset<T, SwimmingCategory$event_booksArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the SwimmingCategory model
   */
  interface SwimmingCategoryFieldRefs {
    readonly id: FieldRef<"SwimmingCategory", 'String'>
    readonly name: FieldRef<"SwimmingCategory", 'String'>
    readonly stroke: FieldRef<"SwimmingCategory", 'String'>
    readonly distance_meters: FieldRef<"SwimmingCategory", 'Int'>
    readonly gender: FieldRef<"SwimmingCategory", 'Gender'>
    readonly registration_fee: FieldRef<"SwimmingCategory", 'Decimal'>
    readonly max_participants: FieldRef<"SwimmingCategory", 'Int'>
    readonly result_visible: FieldRef<"SwimmingCategory", 'Boolean'>
    readonly created_at: FieldRef<"SwimmingCategory", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * SwimmingCategory findUnique
   */
  export type SwimmingCategoryFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * Filter, which SwimmingCategory to fetch.
     */
    where: SwimmingCategoryWhereUniqueInput
  }

  /**
   * SwimmingCategory findUniqueOrThrow
   */
  export type SwimmingCategoryFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * Filter, which SwimmingCategory to fetch.
     */
    where: SwimmingCategoryWhereUniqueInput
  }

  /**
   * SwimmingCategory findFirst
   */
  export type SwimmingCategoryFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * Filter, which SwimmingCategory to fetch.
     */
    where?: SwimmingCategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SwimmingCategories to fetch.
     */
    orderBy?: SwimmingCategoryOrderByWithRelationInput | SwimmingCategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SwimmingCategories.
     */
    cursor?: SwimmingCategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SwimmingCategories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SwimmingCategories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SwimmingCategories.
     */
    distinct?: SwimmingCategoryScalarFieldEnum | SwimmingCategoryScalarFieldEnum[]
  }

  /**
   * SwimmingCategory findFirstOrThrow
   */
  export type SwimmingCategoryFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * Filter, which SwimmingCategory to fetch.
     */
    where?: SwimmingCategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SwimmingCategories to fetch.
     */
    orderBy?: SwimmingCategoryOrderByWithRelationInput | SwimmingCategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SwimmingCategories.
     */
    cursor?: SwimmingCategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SwimmingCategories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SwimmingCategories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SwimmingCategories.
     */
    distinct?: SwimmingCategoryScalarFieldEnum | SwimmingCategoryScalarFieldEnum[]
  }

  /**
   * SwimmingCategory findMany
   */
  export type SwimmingCategoryFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * Filter, which SwimmingCategories to fetch.
     */
    where?: SwimmingCategoryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SwimmingCategories to fetch.
     */
    orderBy?: SwimmingCategoryOrderByWithRelationInput | SwimmingCategoryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing SwimmingCategories.
     */
    cursor?: SwimmingCategoryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SwimmingCategories from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SwimmingCategories.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SwimmingCategories.
     */
    distinct?: SwimmingCategoryScalarFieldEnum | SwimmingCategoryScalarFieldEnum[]
  }

  /**
   * SwimmingCategory create
   */
  export type SwimmingCategoryCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * The data needed to create a SwimmingCategory.
     */
    data: XOR<SwimmingCategoryCreateInput, SwimmingCategoryUncheckedCreateInput>
  }

  /**
   * SwimmingCategory createMany
   */
  export type SwimmingCategoryCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many SwimmingCategories.
     */
    data: SwimmingCategoryCreateManyInput | SwimmingCategoryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SwimmingCategory createManyAndReturn
   */
  export type SwimmingCategoryCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * The data used to create many SwimmingCategories.
     */
    data: SwimmingCategoryCreateManyInput | SwimmingCategoryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SwimmingCategory update
   */
  export type SwimmingCategoryUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * The data needed to update a SwimmingCategory.
     */
    data: XOR<SwimmingCategoryUpdateInput, SwimmingCategoryUncheckedUpdateInput>
    /**
     * Choose, which SwimmingCategory to update.
     */
    where: SwimmingCategoryWhereUniqueInput
  }

  /**
   * SwimmingCategory updateMany
   */
  export type SwimmingCategoryUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update SwimmingCategories.
     */
    data: XOR<SwimmingCategoryUpdateManyMutationInput, SwimmingCategoryUncheckedUpdateManyInput>
    /**
     * Filter which SwimmingCategories to update
     */
    where?: SwimmingCategoryWhereInput
    /**
     * Limit how many SwimmingCategories to update.
     */
    limit?: number
  }

  /**
   * SwimmingCategory updateManyAndReturn
   */
  export type SwimmingCategoryUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * The data used to update SwimmingCategories.
     */
    data: XOR<SwimmingCategoryUpdateManyMutationInput, SwimmingCategoryUncheckedUpdateManyInput>
    /**
     * Filter which SwimmingCategories to update
     */
    where?: SwimmingCategoryWhereInput
    /**
     * Limit how many SwimmingCategories to update.
     */
    limit?: number
  }

  /**
   * SwimmingCategory upsert
   */
  export type SwimmingCategoryUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * The filter to search for the SwimmingCategory to update in case it exists.
     */
    where: SwimmingCategoryWhereUniqueInput
    /**
     * In case the SwimmingCategory found by the `where` argument doesn't exist, create a new SwimmingCategory with this data.
     */
    create: XOR<SwimmingCategoryCreateInput, SwimmingCategoryUncheckedCreateInput>
    /**
     * In case the SwimmingCategory was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SwimmingCategoryUpdateInput, SwimmingCategoryUncheckedUpdateInput>
  }

  /**
   * SwimmingCategory delete
   */
  export type SwimmingCategoryDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
    /**
     * Filter which SwimmingCategory to delete.
     */
    where: SwimmingCategoryWhereUniqueInput
  }

  /**
   * SwimmingCategory deleteMany
   */
  export type SwimmingCategoryDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SwimmingCategories to delete
     */
    where?: SwimmingCategoryWhereInput
    /**
     * Limit how many SwimmingCategories to delete.
     */
    limit?: number
  }

  /**
   * SwimmingCategory.registrations
   */
  export type SwimmingCategory$registrationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    where?: RegistrationWhereInput
    orderBy?: RegistrationOrderByWithRelationInput | RegistrationOrderByWithRelationInput[]
    cursor?: RegistrationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RegistrationScalarFieldEnum | RegistrationScalarFieldEnum[]
  }

  /**
   * SwimmingCategory.race_heats
   */
  export type SwimmingCategory$race_heatsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    where?: RaceHeatWhereInput
    orderBy?: RaceHeatOrderByWithRelationInput | RaceHeatOrderByWithRelationInput[]
    cursor?: RaceHeatWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RaceHeatScalarFieldEnum | RaceHeatScalarFieldEnum[]
  }

  /**
   * SwimmingCategory.event_books
   */
  export type SwimmingCategory$event_booksArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    where?: EventBookWhereInput
    orderBy?: EventBookOrderByWithRelationInput | EventBookOrderByWithRelationInput[]
    cursor?: EventBookWhereUniqueInput
    take?: number
    skip?: number
    distinct?: EventBookScalarFieldEnum | EventBookScalarFieldEnum[]
  }

  /**
   * SwimmingCategory without action
   */
  export type SwimmingCategoryDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SwimmingCategory
     */
    select?: SwimmingCategorySelect<ExtArgs> | null
    /**
     * Omit specific fields from the SwimmingCategory
     */
    omit?: SwimmingCategoryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SwimmingCategoryInclude<ExtArgs> | null
  }


  /**
   * Model Athlete
   */

  export type AggregateAthlete = {
    _count: AthleteCountAggregateOutputType | null
    _avg: AthleteAvgAggregateOutputType | null
    _sum: AthleteSumAggregateOutputType | null
    _min: AthleteMinAggregateOutputType | null
    _max: AthleteMaxAggregateOutputType | null
  }

  export type AthleteAvgAggregateOutputType = {
    age: number | null
  }

  export type AthleteSumAggregateOutputType = {
    age: number | null
  }

  export type AthleteMinAggregateOutputType = {
    id: string | null
    manager_id: string | null
    full_name: string | null
    gender: $Enums.Gender | null
    age: number | null
    student_id: string | null
    institution: string | null
    institution_address: string | null
    city: string | null
    province: string | null
    postal_code: string | null
    institution_type: string | null
    status: $Enums.AthleteStatus | null
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    created_at: Date | null
  }

  export type AthleteMaxAggregateOutputType = {
    id: string | null
    manager_id: string | null
    full_name: string | null
    gender: $Enums.Gender | null
    age: number | null
    student_id: string | null
    institution: string | null
    institution_address: string | null
    city: string | null
    province: string | null
    postal_code: string | null
    institution_type: string | null
    status: $Enums.AthleteStatus | null
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    created_at: Date | null
  }

  export type AthleteCountAggregateOutputType = {
    id: number
    manager_id: number
    full_name: number
    gender: number
    age: number
    student_id: number
    institution: number
    institution_address: number
    city: number
    province: number
    postal_code: number
    institution_type: number
    status: number
    rejection_reason: number
    verified_by: number
    verified_at: number
    created_at: number
    _all: number
  }


  export type AthleteAvgAggregateInputType = {
    age?: true
  }

  export type AthleteSumAggregateInputType = {
    age?: true
  }

  export type AthleteMinAggregateInputType = {
    id?: true
    manager_id?: true
    full_name?: true
    gender?: true
    age?: true
    student_id?: true
    institution?: true
    institution_address?: true
    city?: true
    province?: true
    postal_code?: true
    institution_type?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    created_at?: true
  }

  export type AthleteMaxAggregateInputType = {
    id?: true
    manager_id?: true
    full_name?: true
    gender?: true
    age?: true
    student_id?: true
    institution?: true
    institution_address?: true
    city?: true
    province?: true
    postal_code?: true
    institution_type?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    created_at?: true
  }

  export type AthleteCountAggregateInputType = {
    id?: true
    manager_id?: true
    full_name?: true
    gender?: true
    age?: true
    student_id?: true
    institution?: true
    institution_address?: true
    city?: true
    province?: true
    postal_code?: true
    institution_type?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    created_at?: true
    _all?: true
  }

  export type AthleteAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Athlete to aggregate.
     */
    where?: AthleteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Athletes to fetch.
     */
    orderBy?: AthleteOrderByWithRelationInput | AthleteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AthleteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Athletes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Athletes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Athletes
    **/
    _count?: true | AthleteCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: AthleteAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: AthleteSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AthleteMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AthleteMaxAggregateInputType
  }

  export type GetAthleteAggregateType<T extends AthleteAggregateArgs> = {
        [P in keyof T & keyof AggregateAthlete]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAthlete[P]>
      : GetScalarType<T[P], AggregateAthlete[P]>
  }




  export type AthleteGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AthleteWhereInput
    orderBy?: AthleteOrderByWithAggregationInput | AthleteOrderByWithAggregationInput[]
    by: AthleteScalarFieldEnum[] | AthleteScalarFieldEnum
    having?: AthleteScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AthleteCountAggregateInputType | true
    _avg?: AthleteAvgAggregateInputType
    _sum?: AthleteSumAggregateInputType
    _min?: AthleteMinAggregateInputType
    _max?: AthleteMaxAggregateInputType
  }

  export type AthleteGroupByOutputType = {
    id: string
    manager_id: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type: string
    status: $Enums.AthleteStatus
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    created_at: Date
    _count: AthleteCountAggregateOutputType | null
    _avg: AthleteAvgAggregateOutputType | null
    _sum: AthleteSumAggregateOutputType | null
    _min: AthleteMinAggregateOutputType | null
    _max: AthleteMaxAggregateOutputType | null
  }

  type GetAthleteGroupByPayload<T extends AthleteGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AthleteGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AthleteGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AthleteGroupByOutputType[P]>
            : GetScalarType<T[P], AthleteGroupByOutputType[P]>
        }
      >
    >


  export type AthleteSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    manager_id?: boolean
    full_name?: boolean
    gender?: boolean
    age?: boolean
    student_id?: boolean
    institution?: boolean
    institution_address?: boolean
    city?: boolean
    province?: boolean
    postal_code?: boolean
    institution_type?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    created_at?: boolean
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Athlete$verifierArgs<ExtArgs>
    documents?: boolean | Athlete$documentsArgs<ExtArgs>
    registrations?: boolean | Athlete$registrationsArgs<ExtArgs>
    _count?: boolean | AthleteCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["athlete"]>

  export type AthleteSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    manager_id?: boolean
    full_name?: boolean
    gender?: boolean
    age?: boolean
    student_id?: boolean
    institution?: boolean
    institution_address?: boolean
    city?: boolean
    province?: boolean
    postal_code?: boolean
    institution_type?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    created_at?: boolean
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Athlete$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["athlete"]>

  export type AthleteSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    manager_id?: boolean
    full_name?: boolean
    gender?: boolean
    age?: boolean
    student_id?: boolean
    institution?: boolean
    institution_address?: boolean
    city?: boolean
    province?: boolean
    postal_code?: boolean
    institution_type?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    created_at?: boolean
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Athlete$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["athlete"]>

  export type AthleteSelectScalar = {
    id?: boolean
    manager_id?: boolean
    full_name?: boolean
    gender?: boolean
    age?: boolean
    student_id?: boolean
    institution?: boolean
    institution_address?: boolean
    city?: boolean
    province?: boolean
    postal_code?: boolean
    institution_type?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    created_at?: boolean
  }

  export type AthleteOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "manager_id" | "full_name" | "gender" | "age" | "student_id" | "institution" | "institution_address" | "city" | "province" | "postal_code" | "institution_type" | "status" | "rejection_reason" | "verified_by" | "verified_at" | "created_at", ExtArgs["result"]["athlete"]>
  export type AthleteInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Athlete$verifierArgs<ExtArgs>
    documents?: boolean | Athlete$documentsArgs<ExtArgs>
    registrations?: boolean | Athlete$registrationsArgs<ExtArgs>
    _count?: boolean | AthleteCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type AthleteIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Athlete$verifierArgs<ExtArgs>
  }
  export type AthleteIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Athlete$verifierArgs<ExtArgs>
  }

  export type $AthletePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Athlete"
    objects: {
      manager: Prisma.$UserPayload<ExtArgs>
      verifier: Prisma.$UserPayload<ExtArgs> | null
      documents: Prisma.$AthleteDocumentPayload<ExtArgs>[]
      registrations: Prisma.$RegistrationPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      manager_id: string
      full_name: string
      gender: $Enums.Gender
      age: number
      student_id: string
      institution: string
      institution_address: string
      city: string
      province: string
      postal_code: string
      institution_type: string
      status: $Enums.AthleteStatus
      rejection_reason: string | null
      verified_by: string | null
      verified_at: Date | null
      created_at: Date
    }, ExtArgs["result"]["athlete"]>
    composites: {}
  }

  type AthleteGetPayload<S extends boolean | null | undefined | AthleteDefaultArgs> = $Result.GetResult<Prisma.$AthletePayload, S>

  type AthleteCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<AthleteFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: AthleteCountAggregateInputType | true
    }

  export interface AthleteDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Athlete'], meta: { name: 'Athlete' } }
    /**
     * Find zero or one Athlete that matches the filter.
     * @param {AthleteFindUniqueArgs} args - Arguments to find a Athlete
     * @example
     * // Get one Athlete
     * const athlete = await prisma.athlete.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AthleteFindUniqueArgs>(args: SelectSubset<T, AthleteFindUniqueArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Athlete that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {AthleteFindUniqueOrThrowArgs} args - Arguments to find a Athlete
     * @example
     * // Get one Athlete
     * const athlete = await prisma.athlete.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AthleteFindUniqueOrThrowArgs>(args: SelectSubset<T, AthleteFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Athlete that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteFindFirstArgs} args - Arguments to find a Athlete
     * @example
     * // Get one Athlete
     * const athlete = await prisma.athlete.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AthleteFindFirstArgs>(args?: SelectSubset<T, AthleteFindFirstArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Athlete that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteFindFirstOrThrowArgs} args - Arguments to find a Athlete
     * @example
     * // Get one Athlete
     * const athlete = await prisma.athlete.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AthleteFindFirstOrThrowArgs>(args?: SelectSubset<T, AthleteFindFirstOrThrowArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Athletes that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Athletes
     * const athletes = await prisma.athlete.findMany()
     * 
     * // Get first 10 Athletes
     * const athletes = await prisma.athlete.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const athleteWithIdOnly = await prisma.athlete.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AthleteFindManyArgs>(args?: SelectSubset<T, AthleteFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Athlete.
     * @param {AthleteCreateArgs} args - Arguments to create a Athlete.
     * @example
     * // Create one Athlete
     * const Athlete = await prisma.athlete.create({
     *   data: {
     *     // ... data to create a Athlete
     *   }
     * })
     * 
     */
    create<T extends AthleteCreateArgs>(args: SelectSubset<T, AthleteCreateArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Athletes.
     * @param {AthleteCreateManyArgs} args - Arguments to create many Athletes.
     * @example
     * // Create many Athletes
     * const athlete = await prisma.athlete.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AthleteCreateManyArgs>(args?: SelectSubset<T, AthleteCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Athletes and returns the data saved in the database.
     * @param {AthleteCreateManyAndReturnArgs} args - Arguments to create many Athletes.
     * @example
     * // Create many Athletes
     * const athlete = await prisma.athlete.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Athletes and only return the `id`
     * const athleteWithIdOnly = await prisma.athlete.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends AthleteCreateManyAndReturnArgs>(args?: SelectSubset<T, AthleteCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Athlete.
     * @param {AthleteDeleteArgs} args - Arguments to delete one Athlete.
     * @example
     * // Delete one Athlete
     * const Athlete = await prisma.athlete.delete({
     *   where: {
     *     // ... filter to delete one Athlete
     *   }
     * })
     * 
     */
    delete<T extends AthleteDeleteArgs>(args: SelectSubset<T, AthleteDeleteArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Athlete.
     * @param {AthleteUpdateArgs} args - Arguments to update one Athlete.
     * @example
     * // Update one Athlete
     * const athlete = await prisma.athlete.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AthleteUpdateArgs>(args: SelectSubset<T, AthleteUpdateArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Athletes.
     * @param {AthleteDeleteManyArgs} args - Arguments to filter Athletes to delete.
     * @example
     * // Delete a few Athletes
     * const { count } = await prisma.athlete.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AthleteDeleteManyArgs>(args?: SelectSubset<T, AthleteDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Athletes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Athletes
     * const athlete = await prisma.athlete.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AthleteUpdateManyArgs>(args: SelectSubset<T, AthleteUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Athletes and returns the data updated in the database.
     * @param {AthleteUpdateManyAndReturnArgs} args - Arguments to update many Athletes.
     * @example
     * // Update many Athletes
     * const athlete = await prisma.athlete.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Athletes and only return the `id`
     * const athleteWithIdOnly = await prisma.athlete.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends AthleteUpdateManyAndReturnArgs>(args: SelectSubset<T, AthleteUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Athlete.
     * @param {AthleteUpsertArgs} args - Arguments to update or create a Athlete.
     * @example
     * // Update or create a Athlete
     * const athlete = await prisma.athlete.upsert({
     *   create: {
     *     // ... data to create a Athlete
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Athlete we want to update
     *   }
     * })
     */
    upsert<T extends AthleteUpsertArgs>(args: SelectSubset<T, AthleteUpsertArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Athletes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteCountArgs} args - Arguments to filter Athletes to count.
     * @example
     * // Count the number of Athletes
     * const count = await prisma.athlete.count({
     *   where: {
     *     // ... the filter for the Athletes we want to count
     *   }
     * })
    **/
    count<T extends AthleteCountArgs>(
      args?: Subset<T, AthleteCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AthleteCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Athlete.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends AthleteAggregateArgs>(args: Subset<T, AthleteAggregateArgs>): Prisma.PrismaPromise<GetAthleteAggregateType<T>>

    /**
     * Group by Athlete.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AthleteGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends AthleteGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AthleteGroupByArgs['orderBy'] }
        : { orderBy?: AthleteGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, AthleteGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAthleteGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Athlete model
   */
  readonly fields: AthleteFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Athlete.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AthleteClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    manager<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    verifier<T extends Athlete$verifierArgs<ExtArgs> = {}>(args?: Subset<T, Athlete$verifierArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    documents<T extends Athlete$documentsArgs<ExtArgs> = {}>(args?: Subset<T, Athlete$documentsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AthleteDocumentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    registrations<T extends Athlete$registrationsArgs<ExtArgs> = {}>(args?: Subset<T, Athlete$registrationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Athlete model
   */
  interface AthleteFieldRefs {
    readonly id: FieldRef<"Athlete", 'String'>
    readonly manager_id: FieldRef<"Athlete", 'String'>
    readonly full_name: FieldRef<"Athlete", 'String'>
    readonly gender: FieldRef<"Athlete", 'Gender'>
    readonly age: FieldRef<"Athlete", 'Int'>
    readonly student_id: FieldRef<"Athlete", 'String'>
    readonly institution: FieldRef<"Athlete", 'String'>
    readonly institution_address: FieldRef<"Athlete", 'String'>
    readonly city: FieldRef<"Athlete", 'String'>
    readonly province: FieldRef<"Athlete", 'String'>
    readonly postal_code: FieldRef<"Athlete", 'String'>
    readonly institution_type: FieldRef<"Athlete", 'String'>
    readonly status: FieldRef<"Athlete", 'AthleteStatus'>
    readonly rejection_reason: FieldRef<"Athlete", 'String'>
    readonly verified_by: FieldRef<"Athlete", 'String'>
    readonly verified_at: FieldRef<"Athlete", 'DateTime'>
    readonly created_at: FieldRef<"Athlete", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Athlete findUnique
   */
  export type AthleteFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * Filter, which Athlete to fetch.
     */
    where: AthleteWhereUniqueInput
  }

  /**
   * Athlete findUniqueOrThrow
   */
  export type AthleteFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * Filter, which Athlete to fetch.
     */
    where: AthleteWhereUniqueInput
  }

  /**
   * Athlete findFirst
   */
  export type AthleteFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * Filter, which Athlete to fetch.
     */
    where?: AthleteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Athletes to fetch.
     */
    orderBy?: AthleteOrderByWithRelationInput | AthleteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Athletes.
     */
    cursor?: AthleteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Athletes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Athletes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Athletes.
     */
    distinct?: AthleteScalarFieldEnum | AthleteScalarFieldEnum[]
  }

  /**
   * Athlete findFirstOrThrow
   */
  export type AthleteFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * Filter, which Athlete to fetch.
     */
    where?: AthleteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Athletes to fetch.
     */
    orderBy?: AthleteOrderByWithRelationInput | AthleteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Athletes.
     */
    cursor?: AthleteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Athletes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Athletes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Athletes.
     */
    distinct?: AthleteScalarFieldEnum | AthleteScalarFieldEnum[]
  }

  /**
   * Athlete findMany
   */
  export type AthleteFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * Filter, which Athletes to fetch.
     */
    where?: AthleteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Athletes to fetch.
     */
    orderBy?: AthleteOrderByWithRelationInput | AthleteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Athletes.
     */
    cursor?: AthleteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Athletes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Athletes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Athletes.
     */
    distinct?: AthleteScalarFieldEnum | AthleteScalarFieldEnum[]
  }

  /**
   * Athlete create
   */
  export type AthleteCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * The data needed to create a Athlete.
     */
    data: XOR<AthleteCreateInput, AthleteUncheckedCreateInput>
  }

  /**
   * Athlete createMany
   */
  export type AthleteCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Athletes.
     */
    data: AthleteCreateManyInput | AthleteCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Athlete createManyAndReturn
   */
  export type AthleteCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * The data used to create many Athletes.
     */
    data: AthleteCreateManyInput | AthleteCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Athlete update
   */
  export type AthleteUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * The data needed to update a Athlete.
     */
    data: XOR<AthleteUpdateInput, AthleteUncheckedUpdateInput>
    /**
     * Choose, which Athlete to update.
     */
    where: AthleteWhereUniqueInput
  }

  /**
   * Athlete updateMany
   */
  export type AthleteUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Athletes.
     */
    data: XOR<AthleteUpdateManyMutationInput, AthleteUncheckedUpdateManyInput>
    /**
     * Filter which Athletes to update
     */
    where?: AthleteWhereInput
    /**
     * Limit how many Athletes to update.
     */
    limit?: number
  }

  /**
   * Athlete updateManyAndReturn
   */
  export type AthleteUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * The data used to update Athletes.
     */
    data: XOR<AthleteUpdateManyMutationInput, AthleteUncheckedUpdateManyInput>
    /**
     * Filter which Athletes to update
     */
    where?: AthleteWhereInput
    /**
     * Limit how many Athletes to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Athlete upsert
   */
  export type AthleteUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * The filter to search for the Athlete to update in case it exists.
     */
    where: AthleteWhereUniqueInput
    /**
     * In case the Athlete found by the `where` argument doesn't exist, create a new Athlete with this data.
     */
    create: XOR<AthleteCreateInput, AthleteUncheckedCreateInput>
    /**
     * In case the Athlete was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AthleteUpdateInput, AthleteUncheckedUpdateInput>
  }

  /**
   * Athlete delete
   */
  export type AthleteDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
    /**
     * Filter which Athlete to delete.
     */
    where: AthleteWhereUniqueInput
  }

  /**
   * Athlete deleteMany
   */
  export type AthleteDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Athletes to delete
     */
    where?: AthleteWhereInput
    /**
     * Limit how many Athletes to delete.
     */
    limit?: number
  }

  /**
   * Athlete.verifier
   */
  export type Athlete$verifierArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * Athlete.documents
   */
  export type Athlete$documentsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AthleteDocument
     */
    select?: AthleteDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AthleteDocument
     */
    omit?: AthleteDocumentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteDocumentInclude<ExtArgs> | null
    where?: AthleteDocumentWhereInput
    orderBy?: AthleteDocumentOrderByWithRelationInput | AthleteDocumentOrderByWithRelationInput[]
    cursor?: AthleteDocumentWhereUniqueInput
    take?: number
    skip?: number
    distinct?: AthleteDocumentScalarFieldEnum | AthleteDocumentScalarFieldEnum[]
  }

  /**
   * Athlete.registrations
   */
  export type Athlete$registrationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    where?: RegistrationWhereInput
    orderBy?: RegistrationOrderByWithRelationInput | RegistrationOrderByWithRelationInput[]
    cursor?: RegistrationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RegistrationScalarFieldEnum | RegistrationScalarFieldEnum[]
  }

  /**
   * Athlete without action
   */
  export type AthleteDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Athlete
     */
    select?: AthleteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Athlete
     */
    omit?: AthleteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: AthleteInclude<ExtArgs> | null
  }


  /**
   * Model Registration
   */

  export type AggregateRegistration = {
    _count: RegistrationCountAggregateOutputType | null
    _avg: RegistrationAvgAggregateOutputType | null
    _sum: RegistrationSumAggregateOutputType | null
    _min: RegistrationMinAggregateOutputType | null
    _max: RegistrationMaxAggregateOutputType | null
  }

  export type RegistrationAvgAggregateOutputType = {
    fee_amount: Decimal | null
  }

  export type RegistrationSumAggregateOutputType = {
    fee_amount: Decimal | null
  }

  export type RegistrationMinAggregateOutputType = {
    id: string | null
    athlete_id: string | null
    category_id: string | null
    manager_id: string | null
    bib_number: string | null
    status: $Enums.RegistrationStatus | null
    fee_amount: Decimal | null
    registered_at: Date | null
    seed_time: string | null
  }

  export type RegistrationMaxAggregateOutputType = {
    id: string | null
    athlete_id: string | null
    category_id: string | null
    manager_id: string | null
    bib_number: string | null
    status: $Enums.RegistrationStatus | null
    fee_amount: Decimal | null
    registered_at: Date | null
    seed_time: string | null
  }

  export type RegistrationCountAggregateOutputType = {
    id: number
    athlete_id: number
    category_id: number
    manager_id: number
    bib_number: number
    status: number
    fee_amount: number
    registered_at: number
    seed_time: number
    _all: number
  }


  export type RegistrationAvgAggregateInputType = {
    fee_amount?: true
  }

  export type RegistrationSumAggregateInputType = {
    fee_amount?: true
  }

  export type RegistrationMinAggregateInputType = {
    id?: true
    athlete_id?: true
    category_id?: true
    manager_id?: true
    bib_number?: true
    status?: true
    fee_amount?: true
    registered_at?: true
    seed_time?: true
  }

  export type RegistrationMaxAggregateInputType = {
    id?: true
    athlete_id?: true
    category_id?: true
    manager_id?: true
    bib_number?: true
    status?: true
    fee_amount?: true
    registered_at?: true
    seed_time?: true
  }

  export type RegistrationCountAggregateInputType = {
    id?: true
    athlete_id?: true
    category_id?: true
    manager_id?: true
    bib_number?: true
    status?: true
    fee_amount?: true
    registered_at?: true
    seed_time?: true
    _all?: true
  }

  export type RegistrationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Registration to aggregate.
     */
    where?: RegistrationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Registrations to fetch.
     */
    orderBy?: RegistrationOrderByWithRelationInput | RegistrationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: RegistrationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Registrations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Registrations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Registrations
    **/
    _count?: true | RegistrationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: RegistrationAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: RegistrationSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: RegistrationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: RegistrationMaxAggregateInputType
  }

  export type GetRegistrationAggregateType<T extends RegistrationAggregateArgs> = {
        [P in keyof T & keyof AggregateRegistration]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRegistration[P]>
      : GetScalarType<T[P], AggregateRegistration[P]>
  }




  export type RegistrationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RegistrationWhereInput
    orderBy?: RegistrationOrderByWithAggregationInput | RegistrationOrderByWithAggregationInput[]
    by: RegistrationScalarFieldEnum[] | RegistrationScalarFieldEnum
    having?: RegistrationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: RegistrationCountAggregateInputType | true
    _avg?: RegistrationAvgAggregateInputType
    _sum?: RegistrationSumAggregateInputType
    _min?: RegistrationMinAggregateInputType
    _max?: RegistrationMaxAggregateInputType
  }

  export type RegistrationGroupByOutputType = {
    id: string
    athlete_id: string
    category_id: string
    manager_id: string
    bib_number: string | null
    status: $Enums.RegistrationStatus
    fee_amount: Decimal
    registered_at: Date
    seed_time: string
    _count: RegistrationCountAggregateOutputType | null
    _avg: RegistrationAvgAggregateOutputType | null
    _sum: RegistrationSumAggregateOutputType | null
    _min: RegistrationMinAggregateOutputType | null
    _max: RegistrationMaxAggregateOutputType | null
  }

  type GetRegistrationGroupByPayload<T extends RegistrationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<RegistrationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof RegistrationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RegistrationGroupByOutputType[P]>
            : GetScalarType<T[P], RegistrationGroupByOutputType[P]>
        }
      >
    >


  export type RegistrationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    athlete_id?: boolean
    category_id?: boolean
    manager_id?: boolean
    bib_number?: boolean
    status?: boolean
    fee_amount?: boolean
    registered_at?: boolean
    seed_time?: boolean
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    payment?: boolean | Registration$paymentArgs<ExtArgs>
    race_results?: boolean | Registration$race_resultsArgs<ExtArgs>
    _count?: boolean | RegistrationCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["registration"]>

  export type RegistrationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    athlete_id?: boolean
    category_id?: boolean
    manager_id?: boolean
    bib_number?: boolean
    status?: boolean
    fee_amount?: boolean
    registered_at?: boolean
    seed_time?: boolean
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["registration"]>

  export type RegistrationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    athlete_id?: boolean
    category_id?: boolean
    manager_id?: boolean
    bib_number?: boolean
    status?: boolean
    fee_amount?: boolean
    registered_at?: boolean
    seed_time?: boolean
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["registration"]>

  export type RegistrationSelectScalar = {
    id?: boolean
    athlete_id?: boolean
    category_id?: boolean
    manager_id?: boolean
    bib_number?: boolean
    status?: boolean
    fee_amount?: boolean
    registered_at?: boolean
    seed_time?: boolean
  }

  export type RegistrationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "athlete_id" | "category_id" | "manager_id" | "bib_number" | "status" | "fee_amount" | "registered_at" | "seed_time", ExtArgs["result"]["registration"]>
  export type RegistrationInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    payment?: boolean | Registration$paymentArgs<ExtArgs>
    race_results?: boolean | Registration$race_resultsArgs<ExtArgs>
    _count?: boolean | RegistrationCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type RegistrationIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type RegistrationIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    athlete?: boolean | AthleteDefaultArgs<ExtArgs>
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $RegistrationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Registration"
    objects: {
      athlete: Prisma.$AthletePayload<ExtArgs>
      category: Prisma.$SwimmingCategoryPayload<ExtArgs>
      manager: Prisma.$UserPayload<ExtArgs>
      payment: Prisma.$PaymentPayload<ExtArgs> | null
      race_results: Prisma.$RaceResultPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      athlete_id: string
      category_id: string
      manager_id: string
      bib_number: string | null
      status: $Enums.RegistrationStatus
      fee_amount: Prisma.Decimal
      registered_at: Date
      seed_time: string
    }, ExtArgs["result"]["registration"]>
    composites: {}
  }

  type RegistrationGetPayload<S extends boolean | null | undefined | RegistrationDefaultArgs> = $Result.GetResult<Prisma.$RegistrationPayload, S>

  type RegistrationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<RegistrationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: RegistrationCountAggregateInputType | true
    }

  export interface RegistrationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Registration'], meta: { name: 'Registration' } }
    /**
     * Find zero or one Registration that matches the filter.
     * @param {RegistrationFindUniqueArgs} args - Arguments to find a Registration
     * @example
     * // Get one Registration
     * const registration = await prisma.registration.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RegistrationFindUniqueArgs>(args: SelectSubset<T, RegistrationFindUniqueArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Registration that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {RegistrationFindUniqueOrThrowArgs} args - Arguments to find a Registration
     * @example
     * // Get one Registration
     * const registration = await prisma.registration.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RegistrationFindUniqueOrThrowArgs>(args: SelectSubset<T, RegistrationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Registration that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RegistrationFindFirstArgs} args - Arguments to find a Registration
     * @example
     * // Get one Registration
     * const registration = await prisma.registration.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RegistrationFindFirstArgs>(args?: SelectSubset<T, RegistrationFindFirstArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Registration that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RegistrationFindFirstOrThrowArgs} args - Arguments to find a Registration
     * @example
     * // Get one Registration
     * const registration = await prisma.registration.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RegistrationFindFirstOrThrowArgs>(args?: SelectSubset<T, RegistrationFindFirstOrThrowArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Registrations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RegistrationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Registrations
     * const registrations = await prisma.registration.findMany()
     * 
     * // Get first 10 Registrations
     * const registrations = await prisma.registration.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const registrationWithIdOnly = await prisma.registration.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends RegistrationFindManyArgs>(args?: SelectSubset<T, RegistrationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Registration.
     * @param {RegistrationCreateArgs} args - Arguments to create a Registration.
     * @example
     * // Create one Registration
     * const Registration = await prisma.registration.create({
     *   data: {
     *     // ... data to create a Registration
     *   }
     * })
     * 
     */
    create<T extends RegistrationCreateArgs>(args: SelectSubset<T, RegistrationCreateArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Registrations.
     * @param {RegistrationCreateManyArgs} args - Arguments to create many Registrations.
     * @example
     * // Create many Registrations
     * const registration = await prisma.registration.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends RegistrationCreateManyArgs>(args?: SelectSubset<T, RegistrationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Registrations and returns the data saved in the database.
     * @param {RegistrationCreateManyAndReturnArgs} args - Arguments to create many Registrations.
     * @example
     * // Create many Registrations
     * const registration = await prisma.registration.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Registrations and only return the `id`
     * const registrationWithIdOnly = await prisma.registration.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends RegistrationCreateManyAndReturnArgs>(args?: SelectSubset<T, RegistrationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Registration.
     * @param {RegistrationDeleteArgs} args - Arguments to delete one Registration.
     * @example
     * // Delete one Registration
     * const Registration = await prisma.registration.delete({
     *   where: {
     *     // ... filter to delete one Registration
     *   }
     * })
     * 
     */
    delete<T extends RegistrationDeleteArgs>(args: SelectSubset<T, RegistrationDeleteArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Registration.
     * @param {RegistrationUpdateArgs} args - Arguments to update one Registration.
     * @example
     * // Update one Registration
     * const registration = await prisma.registration.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends RegistrationUpdateArgs>(args: SelectSubset<T, RegistrationUpdateArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Registrations.
     * @param {RegistrationDeleteManyArgs} args - Arguments to filter Registrations to delete.
     * @example
     * // Delete a few Registrations
     * const { count } = await prisma.registration.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends RegistrationDeleteManyArgs>(args?: SelectSubset<T, RegistrationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Registrations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RegistrationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Registrations
     * const registration = await prisma.registration.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends RegistrationUpdateManyArgs>(args: SelectSubset<T, RegistrationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Registrations and returns the data updated in the database.
     * @param {RegistrationUpdateManyAndReturnArgs} args - Arguments to update many Registrations.
     * @example
     * // Update many Registrations
     * const registration = await prisma.registration.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Registrations and only return the `id`
     * const registrationWithIdOnly = await prisma.registration.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends RegistrationUpdateManyAndReturnArgs>(args: SelectSubset<T, RegistrationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Registration.
     * @param {RegistrationUpsertArgs} args - Arguments to update or create a Registration.
     * @example
     * // Update or create a Registration
     * const registration = await prisma.registration.upsert({
     *   create: {
     *     // ... data to create a Registration
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Registration we want to update
     *   }
     * })
     */
    upsert<T extends RegistrationUpsertArgs>(args: SelectSubset<T, RegistrationUpsertArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Registrations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RegistrationCountArgs} args - Arguments to filter Registrations to count.
     * @example
     * // Count the number of Registrations
     * const count = await prisma.registration.count({
     *   where: {
     *     // ... the filter for the Registrations we want to count
     *   }
     * })
    **/
    count<T extends RegistrationCountArgs>(
      args?: Subset<T, RegistrationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], RegistrationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Registration.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RegistrationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends RegistrationAggregateArgs>(args: Subset<T, RegistrationAggregateArgs>): Prisma.PrismaPromise<GetRegistrationAggregateType<T>>

    /**
     * Group by Registration.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RegistrationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends RegistrationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: RegistrationGroupByArgs['orderBy'] }
        : { orderBy?: RegistrationGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, RegistrationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetRegistrationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Registration model
   */
  readonly fields: RegistrationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Registration.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RegistrationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    athlete<T extends AthleteDefaultArgs<ExtArgs> = {}>(args?: Subset<T, AthleteDefaultArgs<ExtArgs>>): Prisma__AthleteClient<$Result.GetResult<Prisma.$AthletePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    category<T extends SwimmingCategoryDefaultArgs<ExtArgs> = {}>(args?: Subset<T, SwimmingCategoryDefaultArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    manager<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    payment<T extends Registration$paymentArgs<ExtArgs> = {}>(args?: Subset<T, Registration$paymentArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    race_results<T extends Registration$race_resultsArgs<ExtArgs> = {}>(args?: Subset<T, Registration$race_resultsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Registration model
   */
  interface RegistrationFieldRefs {
    readonly id: FieldRef<"Registration", 'String'>
    readonly athlete_id: FieldRef<"Registration", 'String'>
    readonly category_id: FieldRef<"Registration", 'String'>
    readonly manager_id: FieldRef<"Registration", 'String'>
    readonly bib_number: FieldRef<"Registration", 'String'>
    readonly status: FieldRef<"Registration", 'RegistrationStatus'>
    readonly fee_amount: FieldRef<"Registration", 'Decimal'>
    readonly registered_at: FieldRef<"Registration", 'DateTime'>
    readonly seed_time: FieldRef<"Registration", 'String'>
  }
    

  // Custom InputTypes
  /**
   * Registration findUnique
   */
  export type RegistrationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * Filter, which Registration to fetch.
     */
    where: RegistrationWhereUniqueInput
  }

  /**
   * Registration findUniqueOrThrow
   */
  export type RegistrationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * Filter, which Registration to fetch.
     */
    where: RegistrationWhereUniqueInput
  }

  /**
   * Registration findFirst
   */
  export type RegistrationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * Filter, which Registration to fetch.
     */
    where?: RegistrationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Registrations to fetch.
     */
    orderBy?: RegistrationOrderByWithRelationInput | RegistrationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Registrations.
     */
    cursor?: RegistrationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Registrations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Registrations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Registrations.
     */
    distinct?: RegistrationScalarFieldEnum | RegistrationScalarFieldEnum[]
  }

  /**
   * Registration findFirstOrThrow
   */
  export type RegistrationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * Filter, which Registration to fetch.
     */
    where?: RegistrationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Registrations to fetch.
     */
    orderBy?: RegistrationOrderByWithRelationInput | RegistrationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Registrations.
     */
    cursor?: RegistrationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Registrations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Registrations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Registrations.
     */
    distinct?: RegistrationScalarFieldEnum | RegistrationScalarFieldEnum[]
  }

  /**
   * Registration findMany
   */
  export type RegistrationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * Filter, which Registrations to fetch.
     */
    where?: RegistrationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Registrations to fetch.
     */
    orderBy?: RegistrationOrderByWithRelationInput | RegistrationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Registrations.
     */
    cursor?: RegistrationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Registrations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Registrations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Registrations.
     */
    distinct?: RegistrationScalarFieldEnum | RegistrationScalarFieldEnum[]
  }

  /**
   * Registration create
   */
  export type RegistrationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * The data needed to create a Registration.
     */
    data: XOR<RegistrationCreateInput, RegistrationUncheckedCreateInput>
  }

  /**
   * Registration createMany
   */
  export type RegistrationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Registrations.
     */
    data: RegistrationCreateManyInput | RegistrationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Registration createManyAndReturn
   */
  export type RegistrationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * The data used to create many Registrations.
     */
    data: RegistrationCreateManyInput | RegistrationCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Registration update
   */
  export type RegistrationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * The data needed to update a Registration.
     */
    data: XOR<RegistrationUpdateInput, RegistrationUncheckedUpdateInput>
    /**
     * Choose, which Registration to update.
     */
    where: RegistrationWhereUniqueInput
  }

  /**
   * Registration updateMany
   */
  export type RegistrationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Registrations.
     */
    data: XOR<RegistrationUpdateManyMutationInput, RegistrationUncheckedUpdateManyInput>
    /**
     * Filter which Registrations to update
     */
    where?: RegistrationWhereInput
    /**
     * Limit how many Registrations to update.
     */
    limit?: number
  }

  /**
   * Registration updateManyAndReturn
   */
  export type RegistrationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * The data used to update Registrations.
     */
    data: XOR<RegistrationUpdateManyMutationInput, RegistrationUncheckedUpdateManyInput>
    /**
     * Filter which Registrations to update
     */
    where?: RegistrationWhereInput
    /**
     * Limit how many Registrations to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Registration upsert
   */
  export type RegistrationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * The filter to search for the Registration to update in case it exists.
     */
    where: RegistrationWhereUniqueInput
    /**
     * In case the Registration found by the `where` argument doesn't exist, create a new Registration with this data.
     */
    create: XOR<RegistrationCreateInput, RegistrationUncheckedCreateInput>
    /**
     * In case the Registration was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RegistrationUpdateInput, RegistrationUncheckedUpdateInput>
  }

  /**
   * Registration delete
   */
  export type RegistrationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
    /**
     * Filter which Registration to delete.
     */
    where: RegistrationWhereUniqueInput
  }

  /**
   * Registration deleteMany
   */
  export type RegistrationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Registrations to delete
     */
    where?: RegistrationWhereInput
    /**
     * Limit how many Registrations to delete.
     */
    limit?: number
  }

  /**
   * Registration.payment
   */
  export type Registration$paymentArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    where?: PaymentWhereInput
  }

  /**
   * Registration.race_results
   */
  export type Registration$race_resultsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    where?: RaceResultWhereInput
    orderBy?: RaceResultOrderByWithRelationInput | RaceResultOrderByWithRelationInput[]
    cursor?: RaceResultWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RaceResultScalarFieldEnum | RaceResultScalarFieldEnum[]
  }

  /**
   * Registration without action
   */
  export type RegistrationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Registration
     */
    select?: RegistrationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Registration
     */
    omit?: RegistrationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RegistrationInclude<ExtArgs> | null
  }


  /**
   * Model Payment
   */

  export type AggregatePayment = {
    _count: PaymentCountAggregateOutputType | null
    _avg: PaymentAvgAggregateOutputType | null
    _sum: PaymentSumAggregateOutputType | null
    _min: PaymentMinAggregateOutputType | null
    _max: PaymentMaxAggregateOutputType | null
  }

  export type PaymentAvgAggregateOutputType = {
    amount: Decimal | null
  }

  export type PaymentSumAggregateOutputType = {
    amount: Decimal | null
  }

  export type PaymentMinAggregateOutputType = {
    id: string | null
    registration_id: string | null
    manager_id: string | null
    amount: Decimal | null
    screenshot_path: string | null
    status: $Enums.PaymentStatus | null
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    submitted_at: Date | null
  }

  export type PaymentMaxAggregateOutputType = {
    id: string | null
    registration_id: string | null
    manager_id: string | null
    amount: Decimal | null
    screenshot_path: string | null
    status: $Enums.PaymentStatus | null
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    submitted_at: Date | null
  }

  export type PaymentCountAggregateOutputType = {
    id: number
    registration_id: number
    manager_id: number
    amount: number
    screenshot_path: number
    status: number
    rejection_reason: number
    verified_by: number
    verified_at: number
    submitted_at: number
    _all: number
  }


  export type PaymentAvgAggregateInputType = {
    amount?: true
  }

  export type PaymentSumAggregateInputType = {
    amount?: true
  }

  export type PaymentMinAggregateInputType = {
    id?: true
    registration_id?: true
    manager_id?: true
    amount?: true
    screenshot_path?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    submitted_at?: true
  }

  export type PaymentMaxAggregateInputType = {
    id?: true
    registration_id?: true
    manager_id?: true
    amount?: true
    screenshot_path?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    submitted_at?: true
  }

  export type PaymentCountAggregateInputType = {
    id?: true
    registration_id?: true
    manager_id?: true
    amount?: true
    screenshot_path?: true
    status?: true
    rejection_reason?: true
    verified_by?: true
    verified_at?: true
    submitted_at?: true
    _all?: true
  }

  export type PaymentAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Payment to aggregate.
     */
    where?: PaymentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Payments to fetch.
     */
    orderBy?: PaymentOrderByWithRelationInput | PaymentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PaymentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Payments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Payments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Payments
    **/
    _count?: true | PaymentCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: PaymentAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: PaymentSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PaymentMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PaymentMaxAggregateInputType
  }

  export type GetPaymentAggregateType<T extends PaymentAggregateArgs> = {
        [P in keyof T & keyof AggregatePayment]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePayment[P]>
      : GetScalarType<T[P], AggregatePayment[P]>
  }




  export type PaymentGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PaymentWhereInput
    orderBy?: PaymentOrderByWithAggregationInput | PaymentOrderByWithAggregationInput[]
    by: PaymentScalarFieldEnum[] | PaymentScalarFieldEnum
    having?: PaymentScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PaymentCountAggregateInputType | true
    _avg?: PaymentAvgAggregateInputType
    _sum?: PaymentSumAggregateInputType
    _min?: PaymentMinAggregateInputType
    _max?: PaymentMaxAggregateInputType
  }

  export type PaymentGroupByOutputType = {
    id: string
    registration_id: string
    manager_id: string
    amount: Decimal
    screenshot_path: string
    status: $Enums.PaymentStatus
    rejection_reason: string | null
    verified_by: string | null
    verified_at: Date | null
    submitted_at: Date
    _count: PaymentCountAggregateOutputType | null
    _avg: PaymentAvgAggregateOutputType | null
    _sum: PaymentSumAggregateOutputType | null
    _min: PaymentMinAggregateOutputType | null
    _max: PaymentMaxAggregateOutputType | null
  }

  type GetPaymentGroupByPayload<T extends PaymentGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PaymentGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PaymentGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PaymentGroupByOutputType[P]>
            : GetScalarType<T[P], PaymentGroupByOutputType[P]>
        }
      >
    >


  export type PaymentSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    registration_id?: boolean
    manager_id?: boolean
    amount?: boolean
    screenshot_path?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    submitted_at?: boolean
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Payment$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["payment"]>

  export type PaymentSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    registration_id?: boolean
    manager_id?: boolean
    amount?: boolean
    screenshot_path?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    submitted_at?: boolean
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Payment$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["payment"]>

  export type PaymentSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    registration_id?: boolean
    manager_id?: boolean
    amount?: boolean
    screenshot_path?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    submitted_at?: boolean
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Payment$verifierArgs<ExtArgs>
  }, ExtArgs["result"]["payment"]>

  export type PaymentSelectScalar = {
    id?: boolean
    registration_id?: boolean
    manager_id?: boolean
    amount?: boolean
    screenshot_path?: boolean
    status?: boolean
    rejection_reason?: boolean
    verified_by?: boolean
    verified_at?: boolean
    submitted_at?: boolean
  }

  export type PaymentOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "registration_id" | "manager_id" | "amount" | "screenshot_path" | "status" | "rejection_reason" | "verified_by" | "verified_at" | "submitted_at", ExtArgs["result"]["payment"]>
  export type PaymentInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Payment$verifierArgs<ExtArgs>
  }
  export type PaymentIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Payment$verifierArgs<ExtArgs>
  }
  export type PaymentIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    manager?: boolean | UserDefaultArgs<ExtArgs>
    verifier?: boolean | Payment$verifierArgs<ExtArgs>
  }

  export type $PaymentPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Payment"
    objects: {
      registration: Prisma.$RegistrationPayload<ExtArgs>
      manager: Prisma.$UserPayload<ExtArgs>
      verifier: Prisma.$UserPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      registration_id: string
      manager_id: string
      amount: Prisma.Decimal
      screenshot_path: string
      status: $Enums.PaymentStatus
      rejection_reason: string | null
      verified_by: string | null
      verified_at: Date | null
      submitted_at: Date
    }, ExtArgs["result"]["payment"]>
    composites: {}
  }

  type PaymentGetPayload<S extends boolean | null | undefined | PaymentDefaultArgs> = $Result.GetResult<Prisma.$PaymentPayload, S>

  type PaymentCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PaymentFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PaymentCountAggregateInputType | true
    }

  export interface PaymentDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Payment'], meta: { name: 'Payment' } }
    /**
     * Find zero or one Payment that matches the filter.
     * @param {PaymentFindUniqueArgs} args - Arguments to find a Payment
     * @example
     * // Get one Payment
     * const payment = await prisma.payment.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PaymentFindUniqueArgs>(args: SelectSubset<T, PaymentFindUniqueArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Payment that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PaymentFindUniqueOrThrowArgs} args - Arguments to find a Payment
     * @example
     * // Get one Payment
     * const payment = await prisma.payment.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PaymentFindUniqueOrThrowArgs>(args: SelectSubset<T, PaymentFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Payment that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PaymentFindFirstArgs} args - Arguments to find a Payment
     * @example
     * // Get one Payment
     * const payment = await prisma.payment.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PaymentFindFirstArgs>(args?: SelectSubset<T, PaymentFindFirstArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Payment that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PaymentFindFirstOrThrowArgs} args - Arguments to find a Payment
     * @example
     * // Get one Payment
     * const payment = await prisma.payment.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PaymentFindFirstOrThrowArgs>(args?: SelectSubset<T, PaymentFindFirstOrThrowArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Payments that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PaymentFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Payments
     * const payments = await prisma.payment.findMany()
     * 
     * // Get first 10 Payments
     * const payments = await prisma.payment.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const paymentWithIdOnly = await prisma.payment.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends PaymentFindManyArgs>(args?: SelectSubset<T, PaymentFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Payment.
     * @param {PaymentCreateArgs} args - Arguments to create a Payment.
     * @example
     * // Create one Payment
     * const Payment = await prisma.payment.create({
     *   data: {
     *     // ... data to create a Payment
     *   }
     * })
     * 
     */
    create<T extends PaymentCreateArgs>(args: SelectSubset<T, PaymentCreateArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Payments.
     * @param {PaymentCreateManyArgs} args - Arguments to create many Payments.
     * @example
     * // Create many Payments
     * const payment = await prisma.payment.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PaymentCreateManyArgs>(args?: SelectSubset<T, PaymentCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Payments and returns the data saved in the database.
     * @param {PaymentCreateManyAndReturnArgs} args - Arguments to create many Payments.
     * @example
     * // Create many Payments
     * const payment = await prisma.payment.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Payments and only return the `id`
     * const paymentWithIdOnly = await prisma.payment.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PaymentCreateManyAndReturnArgs>(args?: SelectSubset<T, PaymentCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Payment.
     * @param {PaymentDeleteArgs} args - Arguments to delete one Payment.
     * @example
     * // Delete one Payment
     * const Payment = await prisma.payment.delete({
     *   where: {
     *     // ... filter to delete one Payment
     *   }
     * })
     * 
     */
    delete<T extends PaymentDeleteArgs>(args: SelectSubset<T, PaymentDeleteArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Payment.
     * @param {PaymentUpdateArgs} args - Arguments to update one Payment.
     * @example
     * // Update one Payment
     * const payment = await prisma.payment.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PaymentUpdateArgs>(args: SelectSubset<T, PaymentUpdateArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Payments.
     * @param {PaymentDeleteManyArgs} args - Arguments to filter Payments to delete.
     * @example
     * // Delete a few Payments
     * const { count } = await prisma.payment.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PaymentDeleteManyArgs>(args?: SelectSubset<T, PaymentDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Payments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PaymentUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Payments
     * const payment = await prisma.payment.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PaymentUpdateManyArgs>(args: SelectSubset<T, PaymentUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Payments and returns the data updated in the database.
     * @param {PaymentUpdateManyAndReturnArgs} args - Arguments to update many Payments.
     * @example
     * // Update many Payments
     * const payment = await prisma.payment.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Payments and only return the `id`
     * const paymentWithIdOnly = await prisma.payment.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends PaymentUpdateManyAndReturnArgs>(args: SelectSubset<T, PaymentUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Payment.
     * @param {PaymentUpsertArgs} args - Arguments to update or create a Payment.
     * @example
     * // Update or create a Payment
     * const payment = await prisma.payment.upsert({
     *   create: {
     *     // ... data to create a Payment
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Payment we want to update
     *   }
     * })
     */
    upsert<T extends PaymentUpsertArgs>(args: SelectSubset<T, PaymentUpsertArgs<ExtArgs>>): Prisma__PaymentClient<$Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Payments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PaymentCountArgs} args - Arguments to filter Payments to count.
     * @example
     * // Count the number of Payments
     * const count = await prisma.payment.count({
     *   where: {
     *     // ... the filter for the Payments we want to count
     *   }
     * })
    **/
    count<T extends PaymentCountArgs>(
      args?: Subset<T, PaymentCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PaymentCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Payment.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PaymentAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends PaymentAggregateArgs>(args: Subset<T, PaymentAggregateArgs>): Prisma.PrismaPromise<GetPaymentAggregateType<T>>

    /**
     * Group by Payment.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PaymentGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends PaymentGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PaymentGroupByArgs['orderBy'] }
        : { orderBy?: PaymentGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, PaymentGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPaymentGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Payment model
   */
  readonly fields: PaymentFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Payment.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PaymentClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    registration<T extends RegistrationDefaultArgs<ExtArgs> = {}>(args?: Subset<T, RegistrationDefaultArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    manager<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    verifier<T extends Payment$verifierArgs<ExtArgs> = {}>(args?: Subset<T, Payment$verifierArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Payment model
   */
  interface PaymentFieldRefs {
    readonly id: FieldRef<"Payment", 'String'>
    readonly registration_id: FieldRef<"Payment", 'String'>
    readonly manager_id: FieldRef<"Payment", 'String'>
    readonly amount: FieldRef<"Payment", 'Decimal'>
    readonly screenshot_path: FieldRef<"Payment", 'String'>
    readonly status: FieldRef<"Payment", 'PaymentStatus'>
    readonly rejection_reason: FieldRef<"Payment", 'String'>
    readonly verified_by: FieldRef<"Payment", 'String'>
    readonly verified_at: FieldRef<"Payment", 'DateTime'>
    readonly submitted_at: FieldRef<"Payment", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Payment findUnique
   */
  export type PaymentFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * Filter, which Payment to fetch.
     */
    where: PaymentWhereUniqueInput
  }

  /**
   * Payment findUniqueOrThrow
   */
  export type PaymentFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * Filter, which Payment to fetch.
     */
    where: PaymentWhereUniqueInput
  }

  /**
   * Payment findFirst
   */
  export type PaymentFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * Filter, which Payment to fetch.
     */
    where?: PaymentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Payments to fetch.
     */
    orderBy?: PaymentOrderByWithRelationInput | PaymentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Payments.
     */
    cursor?: PaymentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Payments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Payments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Payments.
     */
    distinct?: PaymentScalarFieldEnum | PaymentScalarFieldEnum[]
  }

  /**
   * Payment findFirstOrThrow
   */
  export type PaymentFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * Filter, which Payment to fetch.
     */
    where?: PaymentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Payments to fetch.
     */
    orderBy?: PaymentOrderByWithRelationInput | PaymentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Payments.
     */
    cursor?: PaymentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Payments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Payments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Payments.
     */
    distinct?: PaymentScalarFieldEnum | PaymentScalarFieldEnum[]
  }

  /**
   * Payment findMany
   */
  export type PaymentFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * Filter, which Payments to fetch.
     */
    where?: PaymentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Payments to fetch.
     */
    orderBy?: PaymentOrderByWithRelationInput | PaymentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Payments.
     */
    cursor?: PaymentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Payments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Payments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Payments.
     */
    distinct?: PaymentScalarFieldEnum | PaymentScalarFieldEnum[]
  }

  /**
   * Payment create
   */
  export type PaymentCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * The data needed to create a Payment.
     */
    data: XOR<PaymentCreateInput, PaymentUncheckedCreateInput>
  }

  /**
   * Payment createMany
   */
  export type PaymentCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Payments.
     */
    data: PaymentCreateManyInput | PaymentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Payment createManyAndReturn
   */
  export type PaymentCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * The data used to create many Payments.
     */
    data: PaymentCreateManyInput | PaymentCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Payment update
   */
  export type PaymentUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * The data needed to update a Payment.
     */
    data: XOR<PaymentUpdateInput, PaymentUncheckedUpdateInput>
    /**
     * Choose, which Payment to update.
     */
    where: PaymentWhereUniqueInput
  }

  /**
   * Payment updateMany
   */
  export type PaymentUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Payments.
     */
    data: XOR<PaymentUpdateManyMutationInput, PaymentUncheckedUpdateManyInput>
    /**
     * Filter which Payments to update
     */
    where?: PaymentWhereInput
    /**
     * Limit how many Payments to update.
     */
    limit?: number
  }

  /**
   * Payment updateManyAndReturn
   */
  export type PaymentUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * The data used to update Payments.
     */
    data: XOR<PaymentUpdateManyMutationInput, PaymentUncheckedUpdateManyInput>
    /**
     * Filter which Payments to update
     */
    where?: PaymentWhereInput
    /**
     * Limit how many Payments to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Payment upsert
   */
  export type PaymentUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * The filter to search for the Payment to update in case it exists.
     */
    where: PaymentWhereUniqueInput
    /**
     * In case the Payment found by the `where` argument doesn't exist, create a new Payment with this data.
     */
    create: XOR<PaymentCreateInput, PaymentUncheckedCreateInput>
    /**
     * In case the Payment was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PaymentUpdateInput, PaymentUncheckedUpdateInput>
  }

  /**
   * Payment delete
   */
  export type PaymentDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
    /**
     * Filter which Payment to delete.
     */
    where: PaymentWhereUniqueInput
  }

  /**
   * Payment deleteMany
   */
  export type PaymentDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Payments to delete
     */
    where?: PaymentWhereInput
    /**
     * Limit how many Payments to delete.
     */
    limit?: number
  }

  /**
   * Payment.verifier
   */
  export type Payment$verifierArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * Payment without action
   */
  export type PaymentDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Payment
     */
    select?: PaymentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Payment
     */
    omit?: PaymentOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PaymentInclude<ExtArgs> | null
  }


  /**
   * Model RaceHeat
   */

  export type AggregateRaceHeat = {
    _count: RaceHeatCountAggregateOutputType | null
    _avg: RaceHeatAvgAggregateOutputType | null
    _sum: RaceHeatSumAggregateOutputType | null
    _min: RaceHeatMinAggregateOutputType | null
    _max: RaceHeatMaxAggregateOutputType | null
  }

  export type RaceHeatAvgAggregateOutputType = {
    heat_number: number | null
  }

  export type RaceHeatSumAggregateOutputType = {
    heat_number: number | null
  }

  export type RaceHeatMinAggregateOutputType = {
    id: string | null
    category_id: string | null
    heat_number: number | null
    assigned_referee_id: string | null
    status: $Enums.HeatStatus | null
    scheduled_at: Date | null
    started_at: Date | null
    finished_at: Date | null
  }

  export type RaceHeatMaxAggregateOutputType = {
    id: string | null
    category_id: string | null
    heat_number: number | null
    assigned_referee_id: string | null
    status: $Enums.HeatStatus | null
    scheduled_at: Date | null
    started_at: Date | null
    finished_at: Date | null
  }

  export type RaceHeatCountAggregateOutputType = {
    id: number
    category_id: number
    heat_number: number
    assigned_referee_id: number
    status: number
    scheduled_at: number
    started_at: number
    finished_at: number
    _all: number
  }


  export type RaceHeatAvgAggregateInputType = {
    heat_number?: true
  }

  export type RaceHeatSumAggregateInputType = {
    heat_number?: true
  }

  export type RaceHeatMinAggregateInputType = {
    id?: true
    category_id?: true
    heat_number?: true
    assigned_referee_id?: true
    status?: true
    scheduled_at?: true
    started_at?: true
    finished_at?: true
  }

  export type RaceHeatMaxAggregateInputType = {
    id?: true
    category_id?: true
    heat_number?: true
    assigned_referee_id?: true
    status?: true
    scheduled_at?: true
    started_at?: true
    finished_at?: true
  }

  export type RaceHeatCountAggregateInputType = {
    id?: true
    category_id?: true
    heat_number?: true
    assigned_referee_id?: true
    status?: true
    scheduled_at?: true
    started_at?: true
    finished_at?: true
    _all?: true
  }

  export type RaceHeatAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RaceHeat to aggregate.
     */
    where?: RaceHeatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceHeats to fetch.
     */
    orderBy?: RaceHeatOrderByWithRelationInput | RaceHeatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: RaceHeatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceHeats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceHeats.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned RaceHeats
    **/
    _count?: true | RaceHeatCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: RaceHeatAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: RaceHeatSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: RaceHeatMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: RaceHeatMaxAggregateInputType
  }

  export type GetRaceHeatAggregateType<T extends RaceHeatAggregateArgs> = {
        [P in keyof T & keyof AggregateRaceHeat]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRaceHeat[P]>
      : GetScalarType<T[P], AggregateRaceHeat[P]>
  }




  export type RaceHeatGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RaceHeatWhereInput
    orderBy?: RaceHeatOrderByWithAggregationInput | RaceHeatOrderByWithAggregationInput[]
    by: RaceHeatScalarFieldEnum[] | RaceHeatScalarFieldEnum
    having?: RaceHeatScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: RaceHeatCountAggregateInputType | true
    _avg?: RaceHeatAvgAggregateInputType
    _sum?: RaceHeatSumAggregateInputType
    _min?: RaceHeatMinAggregateInputType
    _max?: RaceHeatMaxAggregateInputType
  }

  export type RaceHeatGroupByOutputType = {
    id: string
    category_id: string
    heat_number: number
    assigned_referee_id: string | null
    status: $Enums.HeatStatus
    scheduled_at: Date | null
    started_at: Date | null
    finished_at: Date | null
    _count: RaceHeatCountAggregateOutputType | null
    _avg: RaceHeatAvgAggregateOutputType | null
    _sum: RaceHeatSumAggregateOutputType | null
    _min: RaceHeatMinAggregateOutputType | null
    _max: RaceHeatMaxAggregateOutputType | null
  }

  type GetRaceHeatGroupByPayload<T extends RaceHeatGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<RaceHeatGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof RaceHeatGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RaceHeatGroupByOutputType[P]>
            : GetScalarType<T[P], RaceHeatGroupByOutputType[P]>
        }
      >
    >


  export type RaceHeatSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    category_id?: boolean
    heat_number?: boolean
    assigned_referee_id?: boolean
    status?: boolean
    scheduled_at?: boolean
    started_at?: boolean
    finished_at?: boolean
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    assigned_referee?: boolean | RaceHeat$assigned_refereeArgs<ExtArgs>
    results?: boolean | RaceHeat$resultsArgs<ExtArgs>
    _count?: boolean | RaceHeatCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["raceHeat"]>

  export type RaceHeatSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    category_id?: boolean
    heat_number?: boolean
    assigned_referee_id?: boolean
    status?: boolean
    scheduled_at?: boolean
    started_at?: boolean
    finished_at?: boolean
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    assigned_referee?: boolean | RaceHeat$assigned_refereeArgs<ExtArgs>
  }, ExtArgs["result"]["raceHeat"]>

  export type RaceHeatSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    category_id?: boolean
    heat_number?: boolean
    assigned_referee_id?: boolean
    status?: boolean
    scheduled_at?: boolean
    started_at?: boolean
    finished_at?: boolean
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    assigned_referee?: boolean | RaceHeat$assigned_refereeArgs<ExtArgs>
  }, ExtArgs["result"]["raceHeat"]>

  export type RaceHeatSelectScalar = {
    id?: boolean
    category_id?: boolean
    heat_number?: boolean
    assigned_referee_id?: boolean
    status?: boolean
    scheduled_at?: boolean
    started_at?: boolean
    finished_at?: boolean
  }

  export type RaceHeatOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "category_id" | "heat_number" | "assigned_referee_id" | "status" | "scheduled_at" | "started_at" | "finished_at", ExtArgs["result"]["raceHeat"]>
  export type RaceHeatInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    assigned_referee?: boolean | RaceHeat$assigned_refereeArgs<ExtArgs>
    results?: boolean | RaceHeat$resultsArgs<ExtArgs>
    _count?: boolean | RaceHeatCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type RaceHeatIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    assigned_referee?: boolean | RaceHeat$assigned_refereeArgs<ExtArgs>
  }
  export type RaceHeatIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    assigned_referee?: boolean | RaceHeat$assigned_refereeArgs<ExtArgs>
  }

  export type $RaceHeatPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "RaceHeat"
    objects: {
      category: Prisma.$SwimmingCategoryPayload<ExtArgs>
      assigned_referee: Prisma.$UserPayload<ExtArgs> | null
      results: Prisma.$RaceResultPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      category_id: string
      heat_number: number
      assigned_referee_id: string | null
      status: $Enums.HeatStatus
      scheduled_at: Date | null
      started_at: Date | null
      finished_at: Date | null
    }, ExtArgs["result"]["raceHeat"]>
    composites: {}
  }

  type RaceHeatGetPayload<S extends boolean | null | undefined | RaceHeatDefaultArgs> = $Result.GetResult<Prisma.$RaceHeatPayload, S>

  type RaceHeatCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<RaceHeatFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: RaceHeatCountAggregateInputType | true
    }

  export interface RaceHeatDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['RaceHeat'], meta: { name: 'RaceHeat' } }
    /**
     * Find zero or one RaceHeat that matches the filter.
     * @param {RaceHeatFindUniqueArgs} args - Arguments to find a RaceHeat
     * @example
     * // Get one RaceHeat
     * const raceHeat = await prisma.raceHeat.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RaceHeatFindUniqueArgs>(args: SelectSubset<T, RaceHeatFindUniqueArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one RaceHeat that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {RaceHeatFindUniqueOrThrowArgs} args - Arguments to find a RaceHeat
     * @example
     * // Get one RaceHeat
     * const raceHeat = await prisma.raceHeat.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RaceHeatFindUniqueOrThrowArgs>(args: SelectSubset<T, RaceHeatFindUniqueOrThrowArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RaceHeat that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceHeatFindFirstArgs} args - Arguments to find a RaceHeat
     * @example
     * // Get one RaceHeat
     * const raceHeat = await prisma.raceHeat.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RaceHeatFindFirstArgs>(args?: SelectSubset<T, RaceHeatFindFirstArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RaceHeat that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceHeatFindFirstOrThrowArgs} args - Arguments to find a RaceHeat
     * @example
     * // Get one RaceHeat
     * const raceHeat = await prisma.raceHeat.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RaceHeatFindFirstOrThrowArgs>(args?: SelectSubset<T, RaceHeatFindFirstOrThrowArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more RaceHeats that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceHeatFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all RaceHeats
     * const raceHeats = await prisma.raceHeat.findMany()
     * 
     * // Get first 10 RaceHeats
     * const raceHeats = await prisma.raceHeat.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const raceHeatWithIdOnly = await prisma.raceHeat.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends RaceHeatFindManyArgs>(args?: SelectSubset<T, RaceHeatFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a RaceHeat.
     * @param {RaceHeatCreateArgs} args - Arguments to create a RaceHeat.
     * @example
     * // Create one RaceHeat
     * const RaceHeat = await prisma.raceHeat.create({
     *   data: {
     *     // ... data to create a RaceHeat
     *   }
     * })
     * 
     */
    create<T extends RaceHeatCreateArgs>(args: SelectSubset<T, RaceHeatCreateArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many RaceHeats.
     * @param {RaceHeatCreateManyArgs} args - Arguments to create many RaceHeats.
     * @example
     * // Create many RaceHeats
     * const raceHeat = await prisma.raceHeat.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends RaceHeatCreateManyArgs>(args?: SelectSubset<T, RaceHeatCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many RaceHeats and returns the data saved in the database.
     * @param {RaceHeatCreateManyAndReturnArgs} args - Arguments to create many RaceHeats.
     * @example
     * // Create many RaceHeats
     * const raceHeat = await prisma.raceHeat.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many RaceHeats and only return the `id`
     * const raceHeatWithIdOnly = await prisma.raceHeat.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends RaceHeatCreateManyAndReturnArgs>(args?: SelectSubset<T, RaceHeatCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a RaceHeat.
     * @param {RaceHeatDeleteArgs} args - Arguments to delete one RaceHeat.
     * @example
     * // Delete one RaceHeat
     * const RaceHeat = await prisma.raceHeat.delete({
     *   where: {
     *     // ... filter to delete one RaceHeat
     *   }
     * })
     * 
     */
    delete<T extends RaceHeatDeleteArgs>(args: SelectSubset<T, RaceHeatDeleteArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one RaceHeat.
     * @param {RaceHeatUpdateArgs} args - Arguments to update one RaceHeat.
     * @example
     * // Update one RaceHeat
     * const raceHeat = await prisma.raceHeat.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends RaceHeatUpdateArgs>(args: SelectSubset<T, RaceHeatUpdateArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more RaceHeats.
     * @param {RaceHeatDeleteManyArgs} args - Arguments to filter RaceHeats to delete.
     * @example
     * // Delete a few RaceHeats
     * const { count } = await prisma.raceHeat.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends RaceHeatDeleteManyArgs>(args?: SelectSubset<T, RaceHeatDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RaceHeats.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceHeatUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many RaceHeats
     * const raceHeat = await prisma.raceHeat.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends RaceHeatUpdateManyArgs>(args: SelectSubset<T, RaceHeatUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RaceHeats and returns the data updated in the database.
     * @param {RaceHeatUpdateManyAndReturnArgs} args - Arguments to update many RaceHeats.
     * @example
     * // Update many RaceHeats
     * const raceHeat = await prisma.raceHeat.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more RaceHeats and only return the `id`
     * const raceHeatWithIdOnly = await prisma.raceHeat.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends RaceHeatUpdateManyAndReturnArgs>(args: SelectSubset<T, RaceHeatUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one RaceHeat.
     * @param {RaceHeatUpsertArgs} args - Arguments to update or create a RaceHeat.
     * @example
     * // Update or create a RaceHeat
     * const raceHeat = await prisma.raceHeat.upsert({
     *   create: {
     *     // ... data to create a RaceHeat
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the RaceHeat we want to update
     *   }
     * })
     */
    upsert<T extends RaceHeatUpsertArgs>(args: SelectSubset<T, RaceHeatUpsertArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of RaceHeats.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceHeatCountArgs} args - Arguments to filter RaceHeats to count.
     * @example
     * // Count the number of RaceHeats
     * const count = await prisma.raceHeat.count({
     *   where: {
     *     // ... the filter for the RaceHeats we want to count
     *   }
     * })
    **/
    count<T extends RaceHeatCountArgs>(
      args?: Subset<T, RaceHeatCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], RaceHeatCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a RaceHeat.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceHeatAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends RaceHeatAggregateArgs>(args: Subset<T, RaceHeatAggregateArgs>): Prisma.PrismaPromise<GetRaceHeatAggregateType<T>>

    /**
     * Group by RaceHeat.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceHeatGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends RaceHeatGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: RaceHeatGroupByArgs['orderBy'] }
        : { orderBy?: RaceHeatGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, RaceHeatGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetRaceHeatGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the RaceHeat model
   */
  readonly fields: RaceHeatFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for RaceHeat.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RaceHeatClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    category<T extends SwimmingCategoryDefaultArgs<ExtArgs> = {}>(args?: Subset<T, SwimmingCategoryDefaultArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    assigned_referee<T extends RaceHeat$assigned_refereeArgs<ExtArgs> = {}>(args?: Subset<T, RaceHeat$assigned_refereeArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    results<T extends RaceHeat$resultsArgs<ExtArgs> = {}>(args?: Subset<T, RaceHeat$resultsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the RaceHeat model
   */
  interface RaceHeatFieldRefs {
    readonly id: FieldRef<"RaceHeat", 'String'>
    readonly category_id: FieldRef<"RaceHeat", 'String'>
    readonly heat_number: FieldRef<"RaceHeat", 'Int'>
    readonly assigned_referee_id: FieldRef<"RaceHeat", 'String'>
    readonly status: FieldRef<"RaceHeat", 'HeatStatus'>
    readonly scheduled_at: FieldRef<"RaceHeat", 'DateTime'>
    readonly started_at: FieldRef<"RaceHeat", 'DateTime'>
    readonly finished_at: FieldRef<"RaceHeat", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * RaceHeat findUnique
   */
  export type RaceHeatFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * Filter, which RaceHeat to fetch.
     */
    where: RaceHeatWhereUniqueInput
  }

  /**
   * RaceHeat findUniqueOrThrow
   */
  export type RaceHeatFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * Filter, which RaceHeat to fetch.
     */
    where: RaceHeatWhereUniqueInput
  }

  /**
   * RaceHeat findFirst
   */
  export type RaceHeatFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * Filter, which RaceHeat to fetch.
     */
    where?: RaceHeatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceHeats to fetch.
     */
    orderBy?: RaceHeatOrderByWithRelationInput | RaceHeatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RaceHeats.
     */
    cursor?: RaceHeatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceHeats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceHeats.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RaceHeats.
     */
    distinct?: RaceHeatScalarFieldEnum | RaceHeatScalarFieldEnum[]
  }

  /**
   * RaceHeat findFirstOrThrow
   */
  export type RaceHeatFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * Filter, which RaceHeat to fetch.
     */
    where?: RaceHeatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceHeats to fetch.
     */
    orderBy?: RaceHeatOrderByWithRelationInput | RaceHeatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RaceHeats.
     */
    cursor?: RaceHeatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceHeats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceHeats.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RaceHeats.
     */
    distinct?: RaceHeatScalarFieldEnum | RaceHeatScalarFieldEnum[]
  }

  /**
   * RaceHeat findMany
   */
  export type RaceHeatFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * Filter, which RaceHeats to fetch.
     */
    where?: RaceHeatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceHeats to fetch.
     */
    orderBy?: RaceHeatOrderByWithRelationInput | RaceHeatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing RaceHeats.
     */
    cursor?: RaceHeatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceHeats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceHeats.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RaceHeats.
     */
    distinct?: RaceHeatScalarFieldEnum | RaceHeatScalarFieldEnum[]
  }

  /**
   * RaceHeat create
   */
  export type RaceHeatCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * The data needed to create a RaceHeat.
     */
    data: XOR<RaceHeatCreateInput, RaceHeatUncheckedCreateInput>
  }

  /**
   * RaceHeat createMany
   */
  export type RaceHeatCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many RaceHeats.
     */
    data: RaceHeatCreateManyInput | RaceHeatCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * RaceHeat createManyAndReturn
   */
  export type RaceHeatCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * The data used to create many RaceHeats.
     */
    data: RaceHeatCreateManyInput | RaceHeatCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * RaceHeat update
   */
  export type RaceHeatUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * The data needed to update a RaceHeat.
     */
    data: XOR<RaceHeatUpdateInput, RaceHeatUncheckedUpdateInput>
    /**
     * Choose, which RaceHeat to update.
     */
    where: RaceHeatWhereUniqueInput
  }

  /**
   * RaceHeat updateMany
   */
  export type RaceHeatUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update RaceHeats.
     */
    data: XOR<RaceHeatUpdateManyMutationInput, RaceHeatUncheckedUpdateManyInput>
    /**
     * Filter which RaceHeats to update
     */
    where?: RaceHeatWhereInput
    /**
     * Limit how many RaceHeats to update.
     */
    limit?: number
  }

  /**
   * RaceHeat updateManyAndReturn
   */
  export type RaceHeatUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * The data used to update RaceHeats.
     */
    data: XOR<RaceHeatUpdateManyMutationInput, RaceHeatUncheckedUpdateManyInput>
    /**
     * Filter which RaceHeats to update
     */
    where?: RaceHeatWhereInput
    /**
     * Limit how many RaceHeats to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * RaceHeat upsert
   */
  export type RaceHeatUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * The filter to search for the RaceHeat to update in case it exists.
     */
    where: RaceHeatWhereUniqueInput
    /**
     * In case the RaceHeat found by the `where` argument doesn't exist, create a new RaceHeat with this data.
     */
    create: XOR<RaceHeatCreateInput, RaceHeatUncheckedCreateInput>
    /**
     * In case the RaceHeat was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RaceHeatUpdateInput, RaceHeatUncheckedUpdateInput>
  }

  /**
   * RaceHeat delete
   */
  export type RaceHeatDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
    /**
     * Filter which RaceHeat to delete.
     */
    where: RaceHeatWhereUniqueInput
  }

  /**
   * RaceHeat deleteMany
   */
  export type RaceHeatDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RaceHeats to delete
     */
    where?: RaceHeatWhereInput
    /**
     * Limit how many RaceHeats to delete.
     */
    limit?: number
  }

  /**
   * RaceHeat.assigned_referee
   */
  export type RaceHeat$assigned_refereeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * RaceHeat.results
   */
  export type RaceHeat$resultsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    where?: RaceResultWhereInput
    orderBy?: RaceResultOrderByWithRelationInput | RaceResultOrderByWithRelationInput[]
    cursor?: RaceResultWhereUniqueInput
    take?: number
    skip?: number
    distinct?: RaceResultScalarFieldEnum | RaceResultScalarFieldEnum[]
  }

  /**
   * RaceHeat without action
   */
  export type RaceHeatDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceHeat
     */
    select?: RaceHeatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceHeat
     */
    omit?: RaceHeatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceHeatInclude<ExtArgs> | null
  }


  /**
   * Model RaceResult
   */

  export type AggregateRaceResult = {
    _count: RaceResultCountAggregateOutputType | null
    _avg: RaceResultAvgAggregateOutputType | null
    _sum: RaceResultSumAggregateOutputType | null
    _min: RaceResultMinAggregateOutputType | null
    _max: RaceResultMaxAggregateOutputType | null
  }

  export type RaceResultAvgAggregateOutputType = {
    lane_number: number | null
    finish_position: number | null
  }

  export type RaceResultSumAggregateOutputType = {
    lane_number: number | null
    finish_position: number | null
  }

  export type RaceResultMinAggregateOutputType = {
    id: string | null
    heat_id: string | null
    registration_id: string | null
    lane_number: number | null
    finish_position: number | null
    finish_time: string | null
    is_disqualified: boolean | null
    disqualification_reason: string | null
    recorded_by: string | null
    recorded_at: Date | null
  }

  export type RaceResultMaxAggregateOutputType = {
    id: string | null
    heat_id: string | null
    registration_id: string | null
    lane_number: number | null
    finish_position: number | null
    finish_time: string | null
    is_disqualified: boolean | null
    disqualification_reason: string | null
    recorded_by: string | null
    recorded_at: Date | null
  }

  export type RaceResultCountAggregateOutputType = {
    id: number
    heat_id: number
    registration_id: number
    lane_number: number
    finish_position: number
    finish_time: number
    is_disqualified: number
    disqualification_reason: number
    recorded_by: number
    recorded_at: number
    _all: number
  }


  export type RaceResultAvgAggregateInputType = {
    lane_number?: true
    finish_position?: true
  }

  export type RaceResultSumAggregateInputType = {
    lane_number?: true
    finish_position?: true
  }

  export type RaceResultMinAggregateInputType = {
    id?: true
    heat_id?: true
    registration_id?: true
    lane_number?: true
    finish_position?: true
    finish_time?: true
    is_disqualified?: true
    disqualification_reason?: true
    recorded_by?: true
    recorded_at?: true
  }

  export type RaceResultMaxAggregateInputType = {
    id?: true
    heat_id?: true
    registration_id?: true
    lane_number?: true
    finish_position?: true
    finish_time?: true
    is_disqualified?: true
    disqualification_reason?: true
    recorded_by?: true
    recorded_at?: true
  }

  export type RaceResultCountAggregateInputType = {
    id?: true
    heat_id?: true
    registration_id?: true
    lane_number?: true
    finish_position?: true
    finish_time?: true
    is_disqualified?: true
    disqualification_reason?: true
    recorded_by?: true
    recorded_at?: true
    _all?: true
  }

  export type RaceResultAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RaceResult to aggregate.
     */
    where?: RaceResultWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceResults to fetch.
     */
    orderBy?: RaceResultOrderByWithRelationInput | RaceResultOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: RaceResultWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceResults from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceResults.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned RaceResults
    **/
    _count?: true | RaceResultCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: RaceResultAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: RaceResultSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: RaceResultMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: RaceResultMaxAggregateInputType
  }

  export type GetRaceResultAggregateType<T extends RaceResultAggregateArgs> = {
        [P in keyof T & keyof AggregateRaceResult]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRaceResult[P]>
      : GetScalarType<T[P], AggregateRaceResult[P]>
  }




  export type RaceResultGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RaceResultWhereInput
    orderBy?: RaceResultOrderByWithAggregationInput | RaceResultOrderByWithAggregationInput[]
    by: RaceResultScalarFieldEnum[] | RaceResultScalarFieldEnum
    having?: RaceResultScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: RaceResultCountAggregateInputType | true
    _avg?: RaceResultAvgAggregateInputType
    _sum?: RaceResultSumAggregateInputType
    _min?: RaceResultMinAggregateInputType
    _max?: RaceResultMaxAggregateInputType
  }

  export type RaceResultGroupByOutputType = {
    id: string
    heat_id: string
    registration_id: string
    lane_number: number
    finish_position: number | null
    finish_time: string | null
    is_disqualified: boolean
    disqualification_reason: string | null
    recorded_by: string | null
    recorded_at: Date
    _count: RaceResultCountAggregateOutputType | null
    _avg: RaceResultAvgAggregateOutputType | null
    _sum: RaceResultSumAggregateOutputType | null
    _min: RaceResultMinAggregateOutputType | null
    _max: RaceResultMaxAggregateOutputType | null
  }

  type GetRaceResultGroupByPayload<T extends RaceResultGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<RaceResultGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof RaceResultGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RaceResultGroupByOutputType[P]>
            : GetScalarType<T[P], RaceResultGroupByOutputType[P]>
        }
      >
    >


  export type RaceResultSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    heat_id?: boolean
    registration_id?: boolean
    lane_number?: boolean
    finish_position?: boolean
    finish_time?: boolean
    is_disqualified?: boolean
    disqualification_reason?: boolean
    recorded_by?: boolean
    recorded_at?: boolean
    heat?: boolean | RaceHeatDefaultArgs<ExtArgs>
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    recorder?: boolean | RaceResult$recorderArgs<ExtArgs>
  }, ExtArgs["result"]["raceResult"]>

  export type RaceResultSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    heat_id?: boolean
    registration_id?: boolean
    lane_number?: boolean
    finish_position?: boolean
    finish_time?: boolean
    is_disqualified?: boolean
    disqualification_reason?: boolean
    recorded_by?: boolean
    recorded_at?: boolean
    heat?: boolean | RaceHeatDefaultArgs<ExtArgs>
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    recorder?: boolean | RaceResult$recorderArgs<ExtArgs>
  }, ExtArgs["result"]["raceResult"]>

  export type RaceResultSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    heat_id?: boolean
    registration_id?: boolean
    lane_number?: boolean
    finish_position?: boolean
    finish_time?: boolean
    is_disqualified?: boolean
    disqualification_reason?: boolean
    recorded_by?: boolean
    recorded_at?: boolean
    heat?: boolean | RaceHeatDefaultArgs<ExtArgs>
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    recorder?: boolean | RaceResult$recorderArgs<ExtArgs>
  }, ExtArgs["result"]["raceResult"]>

  export type RaceResultSelectScalar = {
    id?: boolean
    heat_id?: boolean
    registration_id?: boolean
    lane_number?: boolean
    finish_position?: boolean
    finish_time?: boolean
    is_disqualified?: boolean
    disqualification_reason?: boolean
    recorded_by?: boolean
    recorded_at?: boolean
  }

  export type RaceResultOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "heat_id" | "registration_id" | "lane_number" | "finish_position" | "finish_time" | "is_disqualified" | "disqualification_reason" | "recorded_by" | "recorded_at", ExtArgs["result"]["raceResult"]>
  export type RaceResultInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    heat?: boolean | RaceHeatDefaultArgs<ExtArgs>
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    recorder?: boolean | RaceResult$recorderArgs<ExtArgs>
  }
  export type RaceResultIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    heat?: boolean | RaceHeatDefaultArgs<ExtArgs>
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    recorder?: boolean | RaceResult$recorderArgs<ExtArgs>
  }
  export type RaceResultIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    heat?: boolean | RaceHeatDefaultArgs<ExtArgs>
    registration?: boolean | RegistrationDefaultArgs<ExtArgs>
    recorder?: boolean | RaceResult$recorderArgs<ExtArgs>
  }

  export type $RaceResultPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "RaceResult"
    objects: {
      heat: Prisma.$RaceHeatPayload<ExtArgs>
      registration: Prisma.$RegistrationPayload<ExtArgs>
      recorder: Prisma.$UserPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      heat_id: string
      registration_id: string
      lane_number: number
      finish_position: number | null
      finish_time: string | null
      is_disqualified: boolean
      disqualification_reason: string | null
      recorded_by: string | null
      recorded_at: Date
    }, ExtArgs["result"]["raceResult"]>
    composites: {}
  }

  type RaceResultGetPayload<S extends boolean | null | undefined | RaceResultDefaultArgs> = $Result.GetResult<Prisma.$RaceResultPayload, S>

  type RaceResultCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<RaceResultFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: RaceResultCountAggregateInputType | true
    }

  export interface RaceResultDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['RaceResult'], meta: { name: 'RaceResult' } }
    /**
     * Find zero or one RaceResult that matches the filter.
     * @param {RaceResultFindUniqueArgs} args - Arguments to find a RaceResult
     * @example
     * // Get one RaceResult
     * const raceResult = await prisma.raceResult.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RaceResultFindUniqueArgs>(args: SelectSubset<T, RaceResultFindUniqueArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one RaceResult that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {RaceResultFindUniqueOrThrowArgs} args - Arguments to find a RaceResult
     * @example
     * // Get one RaceResult
     * const raceResult = await prisma.raceResult.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RaceResultFindUniqueOrThrowArgs>(args: SelectSubset<T, RaceResultFindUniqueOrThrowArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RaceResult that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceResultFindFirstArgs} args - Arguments to find a RaceResult
     * @example
     * // Get one RaceResult
     * const raceResult = await prisma.raceResult.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RaceResultFindFirstArgs>(args?: SelectSubset<T, RaceResultFindFirstArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RaceResult that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceResultFindFirstOrThrowArgs} args - Arguments to find a RaceResult
     * @example
     * // Get one RaceResult
     * const raceResult = await prisma.raceResult.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RaceResultFindFirstOrThrowArgs>(args?: SelectSubset<T, RaceResultFindFirstOrThrowArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more RaceResults that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceResultFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all RaceResults
     * const raceResults = await prisma.raceResult.findMany()
     * 
     * // Get first 10 RaceResults
     * const raceResults = await prisma.raceResult.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const raceResultWithIdOnly = await prisma.raceResult.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends RaceResultFindManyArgs>(args?: SelectSubset<T, RaceResultFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a RaceResult.
     * @param {RaceResultCreateArgs} args - Arguments to create a RaceResult.
     * @example
     * // Create one RaceResult
     * const RaceResult = await prisma.raceResult.create({
     *   data: {
     *     // ... data to create a RaceResult
     *   }
     * })
     * 
     */
    create<T extends RaceResultCreateArgs>(args: SelectSubset<T, RaceResultCreateArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many RaceResults.
     * @param {RaceResultCreateManyArgs} args - Arguments to create many RaceResults.
     * @example
     * // Create many RaceResults
     * const raceResult = await prisma.raceResult.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends RaceResultCreateManyArgs>(args?: SelectSubset<T, RaceResultCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many RaceResults and returns the data saved in the database.
     * @param {RaceResultCreateManyAndReturnArgs} args - Arguments to create many RaceResults.
     * @example
     * // Create many RaceResults
     * const raceResult = await prisma.raceResult.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many RaceResults and only return the `id`
     * const raceResultWithIdOnly = await prisma.raceResult.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends RaceResultCreateManyAndReturnArgs>(args?: SelectSubset<T, RaceResultCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a RaceResult.
     * @param {RaceResultDeleteArgs} args - Arguments to delete one RaceResult.
     * @example
     * // Delete one RaceResult
     * const RaceResult = await prisma.raceResult.delete({
     *   where: {
     *     // ... filter to delete one RaceResult
     *   }
     * })
     * 
     */
    delete<T extends RaceResultDeleteArgs>(args: SelectSubset<T, RaceResultDeleteArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one RaceResult.
     * @param {RaceResultUpdateArgs} args - Arguments to update one RaceResult.
     * @example
     * // Update one RaceResult
     * const raceResult = await prisma.raceResult.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends RaceResultUpdateArgs>(args: SelectSubset<T, RaceResultUpdateArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more RaceResults.
     * @param {RaceResultDeleteManyArgs} args - Arguments to filter RaceResults to delete.
     * @example
     * // Delete a few RaceResults
     * const { count } = await prisma.raceResult.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends RaceResultDeleteManyArgs>(args?: SelectSubset<T, RaceResultDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RaceResults.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceResultUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many RaceResults
     * const raceResult = await prisma.raceResult.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends RaceResultUpdateManyArgs>(args: SelectSubset<T, RaceResultUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RaceResults and returns the data updated in the database.
     * @param {RaceResultUpdateManyAndReturnArgs} args - Arguments to update many RaceResults.
     * @example
     * // Update many RaceResults
     * const raceResult = await prisma.raceResult.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more RaceResults and only return the `id`
     * const raceResultWithIdOnly = await prisma.raceResult.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends RaceResultUpdateManyAndReturnArgs>(args: SelectSubset<T, RaceResultUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one RaceResult.
     * @param {RaceResultUpsertArgs} args - Arguments to update or create a RaceResult.
     * @example
     * // Update or create a RaceResult
     * const raceResult = await prisma.raceResult.upsert({
     *   create: {
     *     // ... data to create a RaceResult
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the RaceResult we want to update
     *   }
     * })
     */
    upsert<T extends RaceResultUpsertArgs>(args: SelectSubset<T, RaceResultUpsertArgs<ExtArgs>>): Prisma__RaceResultClient<$Result.GetResult<Prisma.$RaceResultPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of RaceResults.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceResultCountArgs} args - Arguments to filter RaceResults to count.
     * @example
     * // Count the number of RaceResults
     * const count = await prisma.raceResult.count({
     *   where: {
     *     // ... the filter for the RaceResults we want to count
     *   }
     * })
    **/
    count<T extends RaceResultCountArgs>(
      args?: Subset<T, RaceResultCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], RaceResultCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a RaceResult.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceResultAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends RaceResultAggregateArgs>(args: Subset<T, RaceResultAggregateArgs>): Prisma.PrismaPromise<GetRaceResultAggregateType<T>>

    /**
     * Group by RaceResult.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RaceResultGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends RaceResultGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: RaceResultGroupByArgs['orderBy'] }
        : { orderBy?: RaceResultGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, RaceResultGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetRaceResultGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the RaceResult model
   */
  readonly fields: RaceResultFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for RaceResult.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RaceResultClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    heat<T extends RaceHeatDefaultArgs<ExtArgs> = {}>(args?: Subset<T, RaceHeatDefaultArgs<ExtArgs>>): Prisma__RaceHeatClient<$Result.GetResult<Prisma.$RaceHeatPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    registration<T extends RegistrationDefaultArgs<ExtArgs> = {}>(args?: Subset<T, RegistrationDefaultArgs<ExtArgs>>): Prisma__RegistrationClient<$Result.GetResult<Prisma.$RegistrationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    recorder<T extends RaceResult$recorderArgs<ExtArgs> = {}>(args?: Subset<T, RaceResult$recorderArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the RaceResult model
   */
  interface RaceResultFieldRefs {
    readonly id: FieldRef<"RaceResult", 'String'>
    readonly heat_id: FieldRef<"RaceResult", 'String'>
    readonly registration_id: FieldRef<"RaceResult", 'String'>
    readonly lane_number: FieldRef<"RaceResult", 'Int'>
    readonly finish_position: FieldRef<"RaceResult", 'Int'>
    readonly finish_time: FieldRef<"RaceResult", 'String'>
    readonly is_disqualified: FieldRef<"RaceResult", 'Boolean'>
    readonly disqualification_reason: FieldRef<"RaceResult", 'String'>
    readonly recorded_by: FieldRef<"RaceResult", 'String'>
    readonly recorded_at: FieldRef<"RaceResult", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * RaceResult findUnique
   */
  export type RaceResultFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * Filter, which RaceResult to fetch.
     */
    where: RaceResultWhereUniqueInput
  }

  /**
   * RaceResult findUniqueOrThrow
   */
  export type RaceResultFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * Filter, which RaceResult to fetch.
     */
    where: RaceResultWhereUniqueInput
  }

  /**
   * RaceResult findFirst
   */
  export type RaceResultFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * Filter, which RaceResult to fetch.
     */
    where?: RaceResultWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceResults to fetch.
     */
    orderBy?: RaceResultOrderByWithRelationInput | RaceResultOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RaceResults.
     */
    cursor?: RaceResultWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceResults from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceResults.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RaceResults.
     */
    distinct?: RaceResultScalarFieldEnum | RaceResultScalarFieldEnum[]
  }

  /**
   * RaceResult findFirstOrThrow
   */
  export type RaceResultFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * Filter, which RaceResult to fetch.
     */
    where?: RaceResultWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceResults to fetch.
     */
    orderBy?: RaceResultOrderByWithRelationInput | RaceResultOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RaceResults.
     */
    cursor?: RaceResultWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceResults from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceResults.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RaceResults.
     */
    distinct?: RaceResultScalarFieldEnum | RaceResultScalarFieldEnum[]
  }

  /**
   * RaceResult findMany
   */
  export type RaceResultFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * Filter, which RaceResults to fetch.
     */
    where?: RaceResultWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RaceResults to fetch.
     */
    orderBy?: RaceResultOrderByWithRelationInput | RaceResultOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing RaceResults.
     */
    cursor?: RaceResultWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RaceResults from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RaceResults.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RaceResults.
     */
    distinct?: RaceResultScalarFieldEnum | RaceResultScalarFieldEnum[]
  }

  /**
   * RaceResult create
   */
  export type RaceResultCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * The data needed to create a RaceResult.
     */
    data: XOR<RaceResultCreateInput, RaceResultUncheckedCreateInput>
  }

  /**
   * RaceResult createMany
   */
  export type RaceResultCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many RaceResults.
     */
    data: RaceResultCreateManyInput | RaceResultCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * RaceResult createManyAndReturn
   */
  export type RaceResultCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * The data used to create many RaceResults.
     */
    data: RaceResultCreateManyInput | RaceResultCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * RaceResult update
   */
  export type RaceResultUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * The data needed to update a RaceResult.
     */
    data: XOR<RaceResultUpdateInput, RaceResultUncheckedUpdateInput>
    /**
     * Choose, which RaceResult to update.
     */
    where: RaceResultWhereUniqueInput
  }

  /**
   * RaceResult updateMany
   */
  export type RaceResultUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update RaceResults.
     */
    data: XOR<RaceResultUpdateManyMutationInput, RaceResultUncheckedUpdateManyInput>
    /**
     * Filter which RaceResults to update
     */
    where?: RaceResultWhereInput
    /**
     * Limit how many RaceResults to update.
     */
    limit?: number
  }

  /**
   * RaceResult updateManyAndReturn
   */
  export type RaceResultUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * The data used to update RaceResults.
     */
    data: XOR<RaceResultUpdateManyMutationInput, RaceResultUncheckedUpdateManyInput>
    /**
     * Filter which RaceResults to update
     */
    where?: RaceResultWhereInput
    /**
     * Limit how many RaceResults to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * RaceResult upsert
   */
  export type RaceResultUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * The filter to search for the RaceResult to update in case it exists.
     */
    where: RaceResultWhereUniqueInput
    /**
     * In case the RaceResult found by the `where` argument doesn't exist, create a new RaceResult with this data.
     */
    create: XOR<RaceResultCreateInput, RaceResultUncheckedCreateInput>
    /**
     * In case the RaceResult was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RaceResultUpdateInput, RaceResultUncheckedUpdateInput>
  }

  /**
   * RaceResult delete
   */
  export type RaceResultDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
    /**
     * Filter which RaceResult to delete.
     */
    where: RaceResultWhereUniqueInput
  }

  /**
   * RaceResult deleteMany
   */
  export type RaceResultDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RaceResults to delete
     */
    where?: RaceResultWhereInput
    /**
     * Limit how many RaceResults to delete.
     */
    limit?: number
  }

  /**
   * RaceResult.recorder
   */
  export type RaceResult$recorderArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * RaceResult without action
   */
  export type RaceResultDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RaceResult
     */
    select?: RaceResultSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RaceResult
     */
    omit?: RaceResultOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: RaceResultInclude<ExtArgs> | null
  }


  /**
   * Model Notification
   */

  export type AggregateNotification = {
    _count: NotificationCountAggregateOutputType | null
    _min: NotificationMinAggregateOutputType | null
    _max: NotificationMaxAggregateOutputType | null
  }

  export type NotificationMinAggregateOutputType = {
    id: string | null
    recipient_id: string | null
    sender_id: string | null
    title: string | null
    message: string | null
    type: $Enums.NotifType | null
    related_entity_id: string | null
    is_read: boolean | null
    sent_at: Date | null
  }

  export type NotificationMaxAggregateOutputType = {
    id: string | null
    recipient_id: string | null
    sender_id: string | null
    title: string | null
    message: string | null
    type: $Enums.NotifType | null
    related_entity_id: string | null
    is_read: boolean | null
    sent_at: Date | null
  }

  export type NotificationCountAggregateOutputType = {
    id: number
    recipient_id: number
    sender_id: number
    title: number
    message: number
    type: number
    related_entity_id: number
    is_read: number
    sent_at: number
    _all: number
  }


  export type NotificationMinAggregateInputType = {
    id?: true
    recipient_id?: true
    sender_id?: true
    title?: true
    message?: true
    type?: true
    related_entity_id?: true
    is_read?: true
    sent_at?: true
  }

  export type NotificationMaxAggregateInputType = {
    id?: true
    recipient_id?: true
    sender_id?: true
    title?: true
    message?: true
    type?: true
    related_entity_id?: true
    is_read?: true
    sent_at?: true
  }

  export type NotificationCountAggregateInputType = {
    id?: true
    recipient_id?: true
    sender_id?: true
    title?: true
    message?: true
    type?: true
    related_entity_id?: true
    is_read?: true
    sent_at?: true
    _all?: true
  }

  export type NotificationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Notification to aggregate.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Notifications
    **/
    _count?: true | NotificationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: NotificationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: NotificationMaxAggregateInputType
  }

  export type GetNotificationAggregateType<T extends NotificationAggregateArgs> = {
        [P in keyof T & keyof AggregateNotification]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateNotification[P]>
      : GetScalarType<T[P], AggregateNotification[P]>
  }




  export type NotificationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithAggregationInput | NotificationOrderByWithAggregationInput[]
    by: NotificationScalarFieldEnum[] | NotificationScalarFieldEnum
    having?: NotificationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: NotificationCountAggregateInputType | true
    _min?: NotificationMinAggregateInputType
    _max?: NotificationMaxAggregateInputType
  }

  export type NotificationGroupByOutputType = {
    id: string
    recipient_id: string
    sender_id: string | null
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id: string | null
    is_read: boolean
    sent_at: Date
    _count: NotificationCountAggregateOutputType | null
    _min: NotificationMinAggregateOutputType | null
    _max: NotificationMaxAggregateOutputType | null
  }

  type GetNotificationGroupByPayload<T extends NotificationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<NotificationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof NotificationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], NotificationGroupByOutputType[P]>
            : GetScalarType<T[P], NotificationGroupByOutputType[P]>
        }
      >
    >


  export type NotificationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    recipient_id?: boolean
    sender_id?: boolean
    title?: boolean
    message?: boolean
    type?: boolean
    related_entity_id?: boolean
    is_read?: boolean
    sent_at?: boolean
    recipient?: boolean | UserDefaultArgs<ExtArgs>
    sender?: boolean | Notification$senderArgs<ExtArgs>
  }, ExtArgs["result"]["notification"]>

  export type NotificationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    recipient_id?: boolean
    sender_id?: boolean
    title?: boolean
    message?: boolean
    type?: boolean
    related_entity_id?: boolean
    is_read?: boolean
    sent_at?: boolean
    recipient?: boolean | UserDefaultArgs<ExtArgs>
    sender?: boolean | Notification$senderArgs<ExtArgs>
  }, ExtArgs["result"]["notification"]>

  export type NotificationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    recipient_id?: boolean
    sender_id?: boolean
    title?: boolean
    message?: boolean
    type?: boolean
    related_entity_id?: boolean
    is_read?: boolean
    sent_at?: boolean
    recipient?: boolean | UserDefaultArgs<ExtArgs>
    sender?: boolean | Notification$senderArgs<ExtArgs>
  }, ExtArgs["result"]["notification"]>

  export type NotificationSelectScalar = {
    id?: boolean
    recipient_id?: boolean
    sender_id?: boolean
    title?: boolean
    message?: boolean
    type?: boolean
    related_entity_id?: boolean
    is_read?: boolean
    sent_at?: boolean
  }

  export type NotificationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "recipient_id" | "sender_id" | "title" | "message" | "type" | "related_entity_id" | "is_read" | "sent_at", ExtArgs["result"]["notification"]>
  export type NotificationInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    recipient?: boolean | UserDefaultArgs<ExtArgs>
    sender?: boolean | Notification$senderArgs<ExtArgs>
  }
  export type NotificationIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    recipient?: boolean | UserDefaultArgs<ExtArgs>
    sender?: boolean | Notification$senderArgs<ExtArgs>
  }
  export type NotificationIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    recipient?: boolean | UserDefaultArgs<ExtArgs>
    sender?: boolean | Notification$senderArgs<ExtArgs>
  }

  export type $NotificationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Notification"
    objects: {
      recipient: Prisma.$UserPayload<ExtArgs>
      sender: Prisma.$UserPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      recipient_id: string
      sender_id: string | null
      title: string
      message: string
      type: $Enums.NotifType
      related_entity_id: string | null
      is_read: boolean
      sent_at: Date
    }, ExtArgs["result"]["notification"]>
    composites: {}
  }

  type NotificationGetPayload<S extends boolean | null | undefined | NotificationDefaultArgs> = $Result.GetResult<Prisma.$NotificationPayload, S>

  type NotificationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<NotificationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: NotificationCountAggregateInputType | true
    }

  export interface NotificationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Notification'], meta: { name: 'Notification' } }
    /**
     * Find zero or one Notification that matches the filter.
     * @param {NotificationFindUniqueArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends NotificationFindUniqueArgs>(args: SelectSubset<T, NotificationFindUniqueArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Notification that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {NotificationFindUniqueOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends NotificationFindUniqueOrThrowArgs>(args: SelectSubset<T, NotificationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Notification that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends NotificationFindFirstArgs>(args?: SelectSubset<T, NotificationFindFirstArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Notification that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends NotificationFindFirstOrThrowArgs>(args?: SelectSubset<T, NotificationFindFirstOrThrowArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Notifications that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Notifications
     * const notifications = await prisma.notification.findMany()
     * 
     * // Get first 10 Notifications
     * const notifications = await prisma.notification.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const notificationWithIdOnly = await prisma.notification.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends NotificationFindManyArgs>(args?: SelectSubset<T, NotificationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Notification.
     * @param {NotificationCreateArgs} args - Arguments to create a Notification.
     * @example
     * // Create one Notification
     * const Notification = await prisma.notification.create({
     *   data: {
     *     // ... data to create a Notification
     *   }
     * })
     * 
     */
    create<T extends NotificationCreateArgs>(args: SelectSubset<T, NotificationCreateArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Notifications.
     * @param {NotificationCreateManyArgs} args - Arguments to create many Notifications.
     * @example
     * // Create many Notifications
     * const notification = await prisma.notification.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends NotificationCreateManyArgs>(args?: SelectSubset<T, NotificationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Notifications and returns the data saved in the database.
     * @param {NotificationCreateManyAndReturnArgs} args - Arguments to create many Notifications.
     * @example
     * // Create many Notifications
     * const notification = await prisma.notification.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Notifications and only return the `id`
     * const notificationWithIdOnly = await prisma.notification.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends NotificationCreateManyAndReturnArgs>(args?: SelectSubset<T, NotificationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Notification.
     * @param {NotificationDeleteArgs} args - Arguments to delete one Notification.
     * @example
     * // Delete one Notification
     * const Notification = await prisma.notification.delete({
     *   where: {
     *     // ... filter to delete one Notification
     *   }
     * })
     * 
     */
    delete<T extends NotificationDeleteArgs>(args: SelectSubset<T, NotificationDeleteArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Notification.
     * @param {NotificationUpdateArgs} args - Arguments to update one Notification.
     * @example
     * // Update one Notification
     * const notification = await prisma.notification.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends NotificationUpdateArgs>(args: SelectSubset<T, NotificationUpdateArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Notifications.
     * @param {NotificationDeleteManyArgs} args - Arguments to filter Notifications to delete.
     * @example
     * // Delete a few Notifications
     * const { count } = await prisma.notification.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends NotificationDeleteManyArgs>(args?: SelectSubset<T, NotificationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Notifications
     * const notification = await prisma.notification.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends NotificationUpdateManyArgs>(args: SelectSubset<T, NotificationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Notifications and returns the data updated in the database.
     * @param {NotificationUpdateManyAndReturnArgs} args - Arguments to update many Notifications.
     * @example
     * // Update many Notifications
     * const notification = await prisma.notification.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Notifications and only return the `id`
     * const notificationWithIdOnly = await prisma.notification.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends NotificationUpdateManyAndReturnArgs>(args: SelectSubset<T, NotificationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Notification.
     * @param {NotificationUpsertArgs} args - Arguments to update or create a Notification.
     * @example
     * // Update or create a Notification
     * const notification = await prisma.notification.upsert({
     *   create: {
     *     // ... data to create a Notification
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Notification we want to update
     *   }
     * })
     */
    upsert<T extends NotificationUpsertArgs>(args: SelectSubset<T, NotificationUpsertArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationCountArgs} args - Arguments to filter Notifications to count.
     * @example
     * // Count the number of Notifications
     * const count = await prisma.notification.count({
     *   where: {
     *     // ... the filter for the Notifications we want to count
     *   }
     * })
    **/
    count<T extends NotificationCountArgs>(
      args?: Subset<T, NotificationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], NotificationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends NotificationAggregateArgs>(args: Subset<T, NotificationAggregateArgs>): Prisma.PrismaPromise<GetNotificationAggregateType<T>>

    /**
     * Group by Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends NotificationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: NotificationGroupByArgs['orderBy'] }
        : { orderBy?: NotificationGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, NotificationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetNotificationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Notification model
   */
  readonly fields: NotificationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Notification.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__NotificationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    recipient<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    sender<T extends Notification$senderArgs<ExtArgs> = {}>(args?: Subset<T, Notification$senderArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Notification model
   */
  interface NotificationFieldRefs {
    readonly id: FieldRef<"Notification", 'String'>
    readonly recipient_id: FieldRef<"Notification", 'String'>
    readonly sender_id: FieldRef<"Notification", 'String'>
    readonly title: FieldRef<"Notification", 'String'>
    readonly message: FieldRef<"Notification", 'String'>
    readonly type: FieldRef<"Notification", 'NotifType'>
    readonly related_entity_id: FieldRef<"Notification", 'String'>
    readonly is_read: FieldRef<"Notification", 'Boolean'>
    readonly sent_at: FieldRef<"Notification", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Notification findUnique
   */
  export type NotificationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification findUniqueOrThrow
   */
  export type NotificationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification findFirst
   */
  export type NotificationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification findFirstOrThrow
   */
  export type NotificationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification findMany
   */
  export type NotificationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notifications to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification create
   */
  export type NotificationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The data needed to create a Notification.
     */
    data: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>
  }

  /**
   * Notification createMany
   */
  export type NotificationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Notifications.
     */
    data: NotificationCreateManyInput | NotificationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Notification createManyAndReturn
   */
  export type NotificationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * The data used to create many Notifications.
     */
    data: NotificationCreateManyInput | NotificationCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Notification update
   */
  export type NotificationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The data needed to update a Notification.
     */
    data: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>
    /**
     * Choose, which Notification to update.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification updateMany
   */
  export type NotificationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Notifications.
     */
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyInput>
    /**
     * Filter which Notifications to update
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to update.
     */
    limit?: number
  }

  /**
   * Notification updateManyAndReturn
   */
  export type NotificationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * The data used to update Notifications.
     */
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyInput>
    /**
     * Filter which Notifications to update
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Notification upsert
   */
  export type NotificationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The filter to search for the Notification to update in case it exists.
     */
    where: NotificationWhereUniqueInput
    /**
     * In case the Notification found by the `where` argument doesn't exist, create a new Notification with this data.
     */
    create: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>
    /**
     * In case the Notification was found with the provided `where` argument, update it with this data.
     */
    update: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>
  }

  /**
   * Notification delete
   */
  export type NotificationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter which Notification to delete.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification deleteMany
   */
  export type NotificationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Notifications to delete
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to delete.
     */
    limit?: number
  }

  /**
   * Notification.sender
   */
  export type Notification$senderArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * Notification without action
   */
  export type NotificationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
  }


  /**
   * Model EventBook
   */

  export type AggregateEventBook = {
    _count: EventBookCountAggregateOutputType | null
    _min: EventBookMinAggregateOutputType | null
    _max: EventBookMaxAggregateOutputType | null
  }

  export type EventBookMinAggregateOutputType = {
    id: string | null
    type: $Enums.BookType | null
    category_id: string | null
    is_visible_to_manager: boolean | null
    is_curated: boolean | null
    exported_pdf_path: string | null
    curated_by: string | null
    curated_at: Date | null
    updated_at: Date | null
  }

  export type EventBookMaxAggregateOutputType = {
    id: string | null
    type: $Enums.BookType | null
    category_id: string | null
    is_visible_to_manager: boolean | null
    is_curated: boolean | null
    exported_pdf_path: string | null
    curated_by: string | null
    curated_at: Date | null
    updated_at: Date | null
  }

  export type EventBookCountAggregateOutputType = {
    id: number
    type: number
    category_id: number
    is_visible_to_manager: number
    is_curated: number
    exported_pdf_path: number
    curated_by: number
    curated_at: number
    updated_at: number
    _all: number
  }


  export type EventBookMinAggregateInputType = {
    id?: true
    type?: true
    category_id?: true
    is_visible_to_manager?: true
    is_curated?: true
    exported_pdf_path?: true
    curated_by?: true
    curated_at?: true
    updated_at?: true
  }

  export type EventBookMaxAggregateInputType = {
    id?: true
    type?: true
    category_id?: true
    is_visible_to_manager?: true
    is_curated?: true
    exported_pdf_path?: true
    curated_by?: true
    curated_at?: true
    updated_at?: true
  }

  export type EventBookCountAggregateInputType = {
    id?: true
    type?: true
    category_id?: true
    is_visible_to_manager?: true
    is_curated?: true
    exported_pdf_path?: true
    curated_by?: true
    curated_at?: true
    updated_at?: true
    _all?: true
  }

  export type EventBookAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EventBook to aggregate.
     */
    where?: EventBookWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventBooks to fetch.
     */
    orderBy?: EventBookOrderByWithRelationInput | EventBookOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: EventBookWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventBooks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventBooks.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned EventBooks
    **/
    _count?: true | EventBookCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: EventBookMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: EventBookMaxAggregateInputType
  }

  export type GetEventBookAggregateType<T extends EventBookAggregateArgs> = {
        [P in keyof T & keyof AggregateEventBook]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEventBook[P]>
      : GetScalarType<T[P], AggregateEventBook[P]>
  }




  export type EventBookGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EventBookWhereInput
    orderBy?: EventBookOrderByWithAggregationInput | EventBookOrderByWithAggregationInput[]
    by: EventBookScalarFieldEnum[] | EventBookScalarFieldEnum
    having?: EventBookScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: EventBookCountAggregateInputType | true
    _min?: EventBookMinAggregateInputType
    _max?: EventBookMaxAggregateInputType
  }

  export type EventBookGroupByOutputType = {
    id: string
    type: $Enums.BookType
    category_id: string
    is_visible_to_manager: boolean
    is_curated: boolean
    exported_pdf_path: string | null
    curated_by: string | null
    curated_at: Date | null
    updated_at: Date
    _count: EventBookCountAggregateOutputType | null
    _min: EventBookMinAggregateOutputType | null
    _max: EventBookMaxAggregateOutputType | null
  }

  type GetEventBookGroupByPayload<T extends EventBookGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<EventBookGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof EventBookGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], EventBookGroupByOutputType[P]>
            : GetScalarType<T[P], EventBookGroupByOutputType[P]>
        }
      >
    >


  export type EventBookSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    type?: boolean
    category_id?: boolean
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: boolean
    curated_by?: boolean
    curated_at?: boolean
    updated_at?: boolean
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    curator?: boolean | EventBook$curatorArgs<ExtArgs>
  }, ExtArgs["result"]["eventBook"]>

  export type EventBookSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    type?: boolean
    category_id?: boolean
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: boolean
    curated_by?: boolean
    curated_at?: boolean
    updated_at?: boolean
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    curator?: boolean | EventBook$curatorArgs<ExtArgs>
  }, ExtArgs["result"]["eventBook"]>

  export type EventBookSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    type?: boolean
    category_id?: boolean
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: boolean
    curated_by?: boolean
    curated_at?: boolean
    updated_at?: boolean
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    curator?: boolean | EventBook$curatorArgs<ExtArgs>
  }, ExtArgs["result"]["eventBook"]>

  export type EventBookSelectScalar = {
    id?: boolean
    type?: boolean
    category_id?: boolean
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: boolean
    curated_by?: boolean
    curated_at?: boolean
    updated_at?: boolean
  }

  export type EventBookOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "type" | "category_id" | "is_visible_to_manager" | "is_curated" | "exported_pdf_path" | "curated_by" | "curated_at" | "updated_at", ExtArgs["result"]["eventBook"]>
  export type EventBookInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    curator?: boolean | EventBook$curatorArgs<ExtArgs>
  }
  export type EventBookIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    curator?: boolean | EventBook$curatorArgs<ExtArgs>
  }
  export type EventBookIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    category?: boolean | SwimmingCategoryDefaultArgs<ExtArgs>
    curator?: boolean | EventBook$curatorArgs<ExtArgs>
  }

  export type $EventBookPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "EventBook"
    objects: {
      category: Prisma.$SwimmingCategoryPayload<ExtArgs>
      curator: Prisma.$UserPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      type: $Enums.BookType
      category_id: string
      is_visible_to_manager: boolean
      is_curated: boolean
      exported_pdf_path: string | null
      curated_by: string | null
      curated_at: Date | null
      updated_at: Date
    }, ExtArgs["result"]["eventBook"]>
    composites: {}
  }

  type EventBookGetPayload<S extends boolean | null | undefined | EventBookDefaultArgs> = $Result.GetResult<Prisma.$EventBookPayload, S>

  type EventBookCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<EventBookFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: EventBookCountAggregateInputType | true
    }

  export interface EventBookDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['EventBook'], meta: { name: 'EventBook' } }
    /**
     * Find zero or one EventBook that matches the filter.
     * @param {EventBookFindUniqueArgs} args - Arguments to find a EventBook
     * @example
     * // Get one EventBook
     * const eventBook = await prisma.eventBook.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends EventBookFindUniqueArgs>(args: SelectSubset<T, EventBookFindUniqueArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one EventBook that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {EventBookFindUniqueOrThrowArgs} args - Arguments to find a EventBook
     * @example
     * // Get one EventBook
     * const eventBook = await prisma.eventBook.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends EventBookFindUniqueOrThrowArgs>(args: SelectSubset<T, EventBookFindUniqueOrThrowArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EventBook that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventBookFindFirstArgs} args - Arguments to find a EventBook
     * @example
     * // Get one EventBook
     * const eventBook = await prisma.eventBook.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends EventBookFindFirstArgs>(args?: SelectSubset<T, EventBookFindFirstArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EventBook that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventBookFindFirstOrThrowArgs} args - Arguments to find a EventBook
     * @example
     * // Get one EventBook
     * const eventBook = await prisma.eventBook.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends EventBookFindFirstOrThrowArgs>(args?: SelectSubset<T, EventBookFindFirstOrThrowArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more EventBooks that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventBookFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all EventBooks
     * const eventBooks = await prisma.eventBook.findMany()
     * 
     * // Get first 10 EventBooks
     * const eventBooks = await prisma.eventBook.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const eventBookWithIdOnly = await prisma.eventBook.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends EventBookFindManyArgs>(args?: SelectSubset<T, EventBookFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a EventBook.
     * @param {EventBookCreateArgs} args - Arguments to create a EventBook.
     * @example
     * // Create one EventBook
     * const EventBook = await prisma.eventBook.create({
     *   data: {
     *     // ... data to create a EventBook
     *   }
     * })
     * 
     */
    create<T extends EventBookCreateArgs>(args: SelectSubset<T, EventBookCreateArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many EventBooks.
     * @param {EventBookCreateManyArgs} args - Arguments to create many EventBooks.
     * @example
     * // Create many EventBooks
     * const eventBook = await prisma.eventBook.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends EventBookCreateManyArgs>(args?: SelectSubset<T, EventBookCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many EventBooks and returns the data saved in the database.
     * @param {EventBookCreateManyAndReturnArgs} args - Arguments to create many EventBooks.
     * @example
     * // Create many EventBooks
     * const eventBook = await prisma.eventBook.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many EventBooks and only return the `id`
     * const eventBookWithIdOnly = await prisma.eventBook.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends EventBookCreateManyAndReturnArgs>(args?: SelectSubset<T, EventBookCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a EventBook.
     * @param {EventBookDeleteArgs} args - Arguments to delete one EventBook.
     * @example
     * // Delete one EventBook
     * const EventBook = await prisma.eventBook.delete({
     *   where: {
     *     // ... filter to delete one EventBook
     *   }
     * })
     * 
     */
    delete<T extends EventBookDeleteArgs>(args: SelectSubset<T, EventBookDeleteArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one EventBook.
     * @param {EventBookUpdateArgs} args - Arguments to update one EventBook.
     * @example
     * // Update one EventBook
     * const eventBook = await prisma.eventBook.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends EventBookUpdateArgs>(args: SelectSubset<T, EventBookUpdateArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more EventBooks.
     * @param {EventBookDeleteManyArgs} args - Arguments to filter EventBooks to delete.
     * @example
     * // Delete a few EventBooks
     * const { count } = await prisma.eventBook.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends EventBookDeleteManyArgs>(args?: SelectSubset<T, EventBookDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EventBooks.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventBookUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many EventBooks
     * const eventBook = await prisma.eventBook.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends EventBookUpdateManyArgs>(args: SelectSubset<T, EventBookUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EventBooks and returns the data updated in the database.
     * @param {EventBookUpdateManyAndReturnArgs} args - Arguments to update many EventBooks.
     * @example
     * // Update many EventBooks
     * const eventBook = await prisma.eventBook.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more EventBooks and only return the `id`
     * const eventBookWithIdOnly = await prisma.eventBook.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends EventBookUpdateManyAndReturnArgs>(args: SelectSubset<T, EventBookUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one EventBook.
     * @param {EventBookUpsertArgs} args - Arguments to update or create a EventBook.
     * @example
     * // Update or create a EventBook
     * const eventBook = await prisma.eventBook.upsert({
     *   create: {
     *     // ... data to create a EventBook
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the EventBook we want to update
     *   }
     * })
     */
    upsert<T extends EventBookUpsertArgs>(args: SelectSubset<T, EventBookUpsertArgs<ExtArgs>>): Prisma__EventBookClient<$Result.GetResult<Prisma.$EventBookPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of EventBooks.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventBookCountArgs} args - Arguments to filter EventBooks to count.
     * @example
     * // Count the number of EventBooks
     * const count = await prisma.eventBook.count({
     *   where: {
     *     // ... the filter for the EventBooks we want to count
     *   }
     * })
    **/
    count<T extends EventBookCountArgs>(
      args?: Subset<T, EventBookCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], EventBookCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a EventBook.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventBookAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends EventBookAggregateArgs>(args: Subset<T, EventBookAggregateArgs>): Prisma.PrismaPromise<GetEventBookAggregateType<T>>

    /**
     * Group by EventBook.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventBookGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends EventBookGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: EventBookGroupByArgs['orderBy'] }
        : { orderBy?: EventBookGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, EventBookGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEventBookGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the EventBook model
   */
  readonly fields: EventBookFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for EventBook.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__EventBookClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    category<T extends SwimmingCategoryDefaultArgs<ExtArgs> = {}>(args?: Subset<T, SwimmingCategoryDefaultArgs<ExtArgs>>): Prisma__SwimmingCategoryClient<$Result.GetResult<Prisma.$SwimmingCategoryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    curator<T extends EventBook$curatorArgs<ExtArgs> = {}>(args?: Subset<T, EventBook$curatorArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the EventBook model
   */
  interface EventBookFieldRefs {
    readonly id: FieldRef<"EventBook", 'String'>
    readonly type: FieldRef<"EventBook", 'BookType'>
    readonly category_id: FieldRef<"EventBook", 'String'>
    readonly is_visible_to_manager: FieldRef<"EventBook", 'Boolean'>
    readonly is_curated: FieldRef<"EventBook", 'Boolean'>
    readonly exported_pdf_path: FieldRef<"EventBook", 'String'>
    readonly curated_by: FieldRef<"EventBook", 'String'>
    readonly curated_at: FieldRef<"EventBook", 'DateTime'>
    readonly updated_at: FieldRef<"EventBook", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * EventBook findUnique
   */
  export type EventBookFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * Filter, which EventBook to fetch.
     */
    where: EventBookWhereUniqueInput
  }

  /**
   * EventBook findUniqueOrThrow
   */
  export type EventBookFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * Filter, which EventBook to fetch.
     */
    where: EventBookWhereUniqueInput
  }

  /**
   * EventBook findFirst
   */
  export type EventBookFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * Filter, which EventBook to fetch.
     */
    where?: EventBookWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventBooks to fetch.
     */
    orderBy?: EventBookOrderByWithRelationInput | EventBookOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EventBooks.
     */
    cursor?: EventBookWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventBooks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventBooks.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EventBooks.
     */
    distinct?: EventBookScalarFieldEnum | EventBookScalarFieldEnum[]
  }

  /**
   * EventBook findFirstOrThrow
   */
  export type EventBookFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * Filter, which EventBook to fetch.
     */
    where?: EventBookWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventBooks to fetch.
     */
    orderBy?: EventBookOrderByWithRelationInput | EventBookOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EventBooks.
     */
    cursor?: EventBookWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventBooks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventBooks.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EventBooks.
     */
    distinct?: EventBookScalarFieldEnum | EventBookScalarFieldEnum[]
  }

  /**
   * EventBook findMany
   */
  export type EventBookFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * Filter, which EventBooks to fetch.
     */
    where?: EventBookWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventBooks to fetch.
     */
    orderBy?: EventBookOrderByWithRelationInput | EventBookOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing EventBooks.
     */
    cursor?: EventBookWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventBooks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventBooks.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EventBooks.
     */
    distinct?: EventBookScalarFieldEnum | EventBookScalarFieldEnum[]
  }

  /**
   * EventBook create
   */
  export type EventBookCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * The data needed to create a EventBook.
     */
    data: XOR<EventBookCreateInput, EventBookUncheckedCreateInput>
  }

  /**
   * EventBook createMany
   */
  export type EventBookCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many EventBooks.
     */
    data: EventBookCreateManyInput | EventBookCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * EventBook createManyAndReturn
   */
  export type EventBookCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * The data used to create many EventBooks.
     */
    data: EventBookCreateManyInput | EventBookCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * EventBook update
   */
  export type EventBookUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * The data needed to update a EventBook.
     */
    data: XOR<EventBookUpdateInput, EventBookUncheckedUpdateInput>
    /**
     * Choose, which EventBook to update.
     */
    where: EventBookWhereUniqueInput
  }

  /**
   * EventBook updateMany
   */
  export type EventBookUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update EventBooks.
     */
    data: XOR<EventBookUpdateManyMutationInput, EventBookUncheckedUpdateManyInput>
    /**
     * Filter which EventBooks to update
     */
    where?: EventBookWhereInput
    /**
     * Limit how many EventBooks to update.
     */
    limit?: number
  }

  /**
   * EventBook updateManyAndReturn
   */
  export type EventBookUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * The data used to update EventBooks.
     */
    data: XOR<EventBookUpdateManyMutationInput, EventBookUncheckedUpdateManyInput>
    /**
     * Filter which EventBooks to update
     */
    where?: EventBookWhereInput
    /**
     * Limit how many EventBooks to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * EventBook upsert
   */
  export type EventBookUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * The filter to search for the EventBook to update in case it exists.
     */
    where: EventBookWhereUniqueInput
    /**
     * In case the EventBook found by the `where` argument doesn't exist, create a new EventBook with this data.
     */
    create: XOR<EventBookCreateInput, EventBookUncheckedCreateInput>
    /**
     * In case the EventBook was found with the provided `where` argument, update it with this data.
     */
    update: XOR<EventBookUpdateInput, EventBookUncheckedUpdateInput>
  }

  /**
   * EventBook delete
   */
  export type EventBookDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
    /**
     * Filter which EventBook to delete.
     */
    where: EventBookWhereUniqueInput
  }

  /**
   * EventBook deleteMany
   */
  export type EventBookDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EventBooks to delete
     */
    where?: EventBookWhereInput
    /**
     * Limit how many EventBooks to delete.
     */
    limit?: number
  }

  /**
   * EventBook.curator
   */
  export type EventBook$curatorArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * EventBook without action
   */
  export type EventBookDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventBook
     */
    select?: EventBookSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventBook
     */
    omit?: EventBookOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventBookInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const UserScalarFieldEnum: {
    id: 'id',
    name: 'name',
    username: 'username',
    email: 'email',
    password_hash: 'password_hash',
    role: 'role',
    institution: 'institution',
    is_active: 'is_active',
    created_by: 'created_by',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum]


  export const AthleteDocumentScalarFieldEnum: {
    id: 'id',
    athlete_id: 'athlete_id',
    doc_type: 'doc_type',
    file_path: 'file_path',
    file_name: 'file_name',
    status: 'status',
    rejection_reason: 'rejection_reason',
    verified_by: 'verified_by',
    verified_at: 'verified_at',
    uploaded_at: 'uploaded_at'
  };

  export type AthleteDocumentScalarFieldEnum = (typeof AthleteDocumentScalarFieldEnum)[keyof typeof AthleteDocumentScalarFieldEnum]


  export const SwimmingCategoryScalarFieldEnum: {
    id: 'id',
    name: 'name',
    stroke: 'stroke',
    distance_meters: 'distance_meters',
    gender: 'gender',
    registration_fee: 'registration_fee',
    max_participants: 'max_participants',
    result_visible: 'result_visible',
    created_at: 'created_at'
  };

  export type SwimmingCategoryScalarFieldEnum = (typeof SwimmingCategoryScalarFieldEnum)[keyof typeof SwimmingCategoryScalarFieldEnum]


  export const AthleteScalarFieldEnum: {
    id: 'id',
    manager_id: 'manager_id',
    full_name: 'full_name',
    gender: 'gender',
    age: 'age',
    student_id: 'student_id',
    institution: 'institution',
    institution_address: 'institution_address',
    city: 'city',
    province: 'province',
    postal_code: 'postal_code',
    institution_type: 'institution_type',
    status: 'status',
    rejection_reason: 'rejection_reason',
    verified_by: 'verified_by',
    verified_at: 'verified_at',
    created_at: 'created_at'
  };

  export type AthleteScalarFieldEnum = (typeof AthleteScalarFieldEnum)[keyof typeof AthleteScalarFieldEnum]


  export const RegistrationScalarFieldEnum: {
    id: 'id',
    athlete_id: 'athlete_id',
    category_id: 'category_id',
    manager_id: 'manager_id',
    bib_number: 'bib_number',
    status: 'status',
    fee_amount: 'fee_amount',
    registered_at: 'registered_at',
    seed_time: 'seed_time'
  };

  export type RegistrationScalarFieldEnum = (typeof RegistrationScalarFieldEnum)[keyof typeof RegistrationScalarFieldEnum]


  export const PaymentScalarFieldEnum: {
    id: 'id',
    registration_id: 'registration_id',
    manager_id: 'manager_id',
    amount: 'amount',
    screenshot_path: 'screenshot_path',
    status: 'status',
    rejection_reason: 'rejection_reason',
    verified_by: 'verified_by',
    verified_at: 'verified_at',
    submitted_at: 'submitted_at'
  };

  export type PaymentScalarFieldEnum = (typeof PaymentScalarFieldEnum)[keyof typeof PaymentScalarFieldEnum]


  export const RaceHeatScalarFieldEnum: {
    id: 'id',
    category_id: 'category_id',
    heat_number: 'heat_number',
    assigned_referee_id: 'assigned_referee_id',
    status: 'status',
    scheduled_at: 'scheduled_at',
    started_at: 'started_at',
    finished_at: 'finished_at'
  };

  export type RaceHeatScalarFieldEnum = (typeof RaceHeatScalarFieldEnum)[keyof typeof RaceHeatScalarFieldEnum]


  export const RaceResultScalarFieldEnum: {
    id: 'id',
    heat_id: 'heat_id',
    registration_id: 'registration_id',
    lane_number: 'lane_number',
    finish_position: 'finish_position',
    finish_time: 'finish_time',
    is_disqualified: 'is_disqualified',
    disqualification_reason: 'disqualification_reason',
    recorded_by: 'recorded_by',
    recorded_at: 'recorded_at'
  };

  export type RaceResultScalarFieldEnum = (typeof RaceResultScalarFieldEnum)[keyof typeof RaceResultScalarFieldEnum]


  export const NotificationScalarFieldEnum: {
    id: 'id',
    recipient_id: 'recipient_id',
    sender_id: 'sender_id',
    title: 'title',
    message: 'message',
    type: 'type',
    related_entity_id: 'related_entity_id',
    is_read: 'is_read',
    sent_at: 'sent_at'
  };

  export type NotificationScalarFieldEnum = (typeof NotificationScalarFieldEnum)[keyof typeof NotificationScalarFieldEnum]


  export const EventBookScalarFieldEnum: {
    id: 'id',
    type: 'type',
    category_id: 'category_id',
    is_visible_to_manager: 'is_visible_to_manager',
    is_curated: 'is_curated',
    exported_pdf_path: 'exported_pdf_path',
    curated_by: 'curated_by',
    curated_at: 'curated_at',
    updated_at: 'updated_at'
  };

  export type EventBookScalarFieldEnum = (typeof EventBookScalarFieldEnum)[keyof typeof EventBookScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'Role'
   */
  export type EnumRoleFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Role'>
    


  /**
   * Reference to a field of type 'Role[]'
   */
  export type ListEnumRoleFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Role[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'DocType'
   */
  export type EnumDocTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DocType'>
    


  /**
   * Reference to a field of type 'DocType[]'
   */
  export type ListEnumDocTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DocType[]'>
    


  /**
   * Reference to a field of type 'DocStatus'
   */
  export type EnumDocStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DocStatus'>
    


  /**
   * Reference to a field of type 'DocStatus[]'
   */
  export type ListEnumDocStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DocStatus[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'Gender'
   */
  export type EnumGenderFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Gender'>
    


  /**
   * Reference to a field of type 'Gender[]'
   */
  export type ListEnumGenderFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Gender[]'>
    


  /**
   * Reference to a field of type 'Decimal'
   */
  export type DecimalFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Decimal'>
    


  /**
   * Reference to a field of type 'Decimal[]'
   */
  export type ListDecimalFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Decimal[]'>
    


  /**
   * Reference to a field of type 'AthleteStatus'
   */
  export type EnumAthleteStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'AthleteStatus'>
    


  /**
   * Reference to a field of type 'AthleteStatus[]'
   */
  export type ListEnumAthleteStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'AthleteStatus[]'>
    


  /**
   * Reference to a field of type 'RegistrationStatus'
   */
  export type EnumRegistrationStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RegistrationStatus'>
    


  /**
   * Reference to a field of type 'RegistrationStatus[]'
   */
  export type ListEnumRegistrationStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'RegistrationStatus[]'>
    


  /**
   * Reference to a field of type 'PaymentStatus'
   */
  export type EnumPaymentStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'PaymentStatus'>
    


  /**
   * Reference to a field of type 'PaymentStatus[]'
   */
  export type ListEnumPaymentStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'PaymentStatus[]'>
    


  /**
   * Reference to a field of type 'HeatStatus'
   */
  export type EnumHeatStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'HeatStatus'>
    


  /**
   * Reference to a field of type 'HeatStatus[]'
   */
  export type ListEnumHeatStatusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'HeatStatus[]'>
    


  /**
   * Reference to a field of type 'NotifType'
   */
  export type EnumNotifTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'NotifType'>
    


  /**
   * Reference to a field of type 'NotifType[]'
   */
  export type ListEnumNotifTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'NotifType[]'>
    


  /**
   * Reference to a field of type 'BookType'
   */
  export type EnumBookTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'BookType'>
    


  /**
   * Reference to a field of type 'BookType[]'
   */
  export type ListEnumBookTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'BookType[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    
  /**
   * Deep Input Types
   */


  export type UserWhereInput = {
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    id?: UuidFilter<"User"> | string
    name?: StringFilter<"User"> | string
    username?: StringNullableFilter<"User"> | string | null
    email?: StringFilter<"User"> | string
    password_hash?: StringFilter<"User"> | string
    role?: EnumRoleFilter<"User"> | $Enums.Role
    institution?: StringNullableFilter<"User"> | string | null
    is_active?: BoolFilter<"User"> | boolean
    created_by?: UuidNullableFilter<"User"> | string | null
    created_at?: DateTimeFilter<"User"> | Date | string
    updated_at?: DateTimeFilter<"User"> | Date | string
    creator?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    created_users?: UserListRelationFilter
    athletes?: AthleteListRelationFilter
    registrations?: RegistrationListRelationFilter
    payments?: PaymentListRelationFilter
    assigned_heats?: RaceHeatListRelationFilter
    recorded_results?: RaceResultListRelationFilter
    notifications?: NotificationListRelationFilter
    sent_notifications?: NotificationListRelationFilter
    verified_athletes?: AthleteListRelationFilter
    verified_docs?: AthleteDocumentListRelationFilter
    verified_payments?: PaymentListRelationFilter
    curated_books?: EventBookListRelationFilter
  }

  export type UserOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    username?: SortOrderInput | SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    role?: SortOrder
    institution?: SortOrderInput | SortOrder
    is_active?: SortOrder
    created_by?: SortOrderInput | SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
    creator?: UserOrderByWithRelationInput
    created_users?: UserOrderByRelationAggregateInput
    athletes?: AthleteOrderByRelationAggregateInput
    registrations?: RegistrationOrderByRelationAggregateInput
    payments?: PaymentOrderByRelationAggregateInput
    assigned_heats?: RaceHeatOrderByRelationAggregateInput
    recorded_results?: RaceResultOrderByRelationAggregateInput
    notifications?: NotificationOrderByRelationAggregateInput
    sent_notifications?: NotificationOrderByRelationAggregateInput
    verified_athletes?: AthleteOrderByRelationAggregateInput
    verified_docs?: AthleteDocumentOrderByRelationAggregateInput
    verified_payments?: PaymentOrderByRelationAggregateInput
    curated_books?: EventBookOrderByRelationAggregateInput
  }

  export type UserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    username?: string
    email?: string
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    name?: StringFilter<"User"> | string
    password_hash?: StringFilter<"User"> | string
    role?: EnumRoleFilter<"User"> | $Enums.Role
    institution?: StringNullableFilter<"User"> | string | null
    is_active?: BoolFilter<"User"> | boolean
    created_by?: UuidNullableFilter<"User"> | string | null
    created_at?: DateTimeFilter<"User"> | Date | string
    updated_at?: DateTimeFilter<"User"> | Date | string
    creator?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    created_users?: UserListRelationFilter
    athletes?: AthleteListRelationFilter
    registrations?: RegistrationListRelationFilter
    payments?: PaymentListRelationFilter
    assigned_heats?: RaceHeatListRelationFilter
    recorded_results?: RaceResultListRelationFilter
    notifications?: NotificationListRelationFilter
    sent_notifications?: NotificationListRelationFilter
    verified_athletes?: AthleteListRelationFilter
    verified_docs?: AthleteDocumentListRelationFilter
    verified_payments?: PaymentListRelationFilter
    curated_books?: EventBookListRelationFilter
  }, "id" | "username" | "email">

  export type UserOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    username?: SortOrderInput | SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    role?: SortOrder
    institution?: SortOrderInput | SortOrder
    is_active?: SortOrder
    created_by?: SortOrderInput | SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
    _count?: UserCountOrderByAggregateInput
    _max?: UserMaxOrderByAggregateInput
    _min?: UserMinOrderByAggregateInput
  }

  export type UserScalarWhereWithAggregatesInput = {
    AND?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    OR?: UserScalarWhereWithAggregatesInput[]
    NOT?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"User"> | string
    name?: StringWithAggregatesFilter<"User"> | string
    username?: StringNullableWithAggregatesFilter<"User"> | string | null
    email?: StringWithAggregatesFilter<"User"> | string
    password_hash?: StringWithAggregatesFilter<"User"> | string
    role?: EnumRoleWithAggregatesFilter<"User"> | $Enums.Role
    institution?: StringNullableWithAggregatesFilter<"User"> | string | null
    is_active?: BoolWithAggregatesFilter<"User"> | boolean
    created_by?: UuidNullableWithAggregatesFilter<"User"> | string | null
    created_at?: DateTimeWithAggregatesFilter<"User"> | Date | string
    updated_at?: DateTimeWithAggregatesFilter<"User"> | Date | string
  }

  export type AthleteDocumentWhereInput = {
    AND?: AthleteDocumentWhereInput | AthleteDocumentWhereInput[]
    OR?: AthleteDocumentWhereInput[]
    NOT?: AthleteDocumentWhereInput | AthleteDocumentWhereInput[]
    id?: UuidFilter<"AthleteDocument"> | string
    athlete_id?: UuidFilter<"AthleteDocument"> | string
    doc_type?: EnumDocTypeFilter<"AthleteDocument"> | $Enums.DocType
    file_path?: StringFilter<"AthleteDocument"> | string
    file_name?: StringFilter<"AthleteDocument"> | string
    status?: EnumDocStatusFilter<"AthleteDocument"> | $Enums.DocStatus
    rejection_reason?: StringNullableFilter<"AthleteDocument"> | string | null
    verified_by?: UuidNullableFilter<"AthleteDocument"> | string | null
    verified_at?: DateTimeNullableFilter<"AthleteDocument"> | Date | string | null
    uploaded_at?: DateTimeFilter<"AthleteDocument"> | Date | string
    athlete?: XOR<AthleteScalarRelationFilter, AthleteWhereInput>
    verifier?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }

  export type AthleteDocumentOrderByWithRelationInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    doc_type?: SortOrder
    file_path?: SortOrder
    file_name?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrderInput | SortOrder
    verified_by?: SortOrderInput | SortOrder
    verified_at?: SortOrderInput | SortOrder
    uploaded_at?: SortOrder
    athlete?: AthleteOrderByWithRelationInput
    verifier?: UserOrderByWithRelationInput
  }

  export type AthleteDocumentWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: AthleteDocumentWhereInput | AthleteDocumentWhereInput[]
    OR?: AthleteDocumentWhereInput[]
    NOT?: AthleteDocumentWhereInput | AthleteDocumentWhereInput[]
    athlete_id?: UuidFilter<"AthleteDocument"> | string
    doc_type?: EnumDocTypeFilter<"AthleteDocument"> | $Enums.DocType
    file_path?: StringFilter<"AthleteDocument"> | string
    file_name?: StringFilter<"AthleteDocument"> | string
    status?: EnumDocStatusFilter<"AthleteDocument"> | $Enums.DocStatus
    rejection_reason?: StringNullableFilter<"AthleteDocument"> | string | null
    verified_by?: UuidNullableFilter<"AthleteDocument"> | string | null
    verified_at?: DateTimeNullableFilter<"AthleteDocument"> | Date | string | null
    uploaded_at?: DateTimeFilter<"AthleteDocument"> | Date | string
    athlete?: XOR<AthleteScalarRelationFilter, AthleteWhereInput>
    verifier?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }, "id">

  export type AthleteDocumentOrderByWithAggregationInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    doc_type?: SortOrder
    file_path?: SortOrder
    file_name?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrderInput | SortOrder
    verified_by?: SortOrderInput | SortOrder
    verified_at?: SortOrderInput | SortOrder
    uploaded_at?: SortOrder
    _count?: AthleteDocumentCountOrderByAggregateInput
    _max?: AthleteDocumentMaxOrderByAggregateInput
    _min?: AthleteDocumentMinOrderByAggregateInput
  }

  export type AthleteDocumentScalarWhereWithAggregatesInput = {
    AND?: AthleteDocumentScalarWhereWithAggregatesInput | AthleteDocumentScalarWhereWithAggregatesInput[]
    OR?: AthleteDocumentScalarWhereWithAggregatesInput[]
    NOT?: AthleteDocumentScalarWhereWithAggregatesInput | AthleteDocumentScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"AthleteDocument"> | string
    athlete_id?: UuidWithAggregatesFilter<"AthleteDocument"> | string
    doc_type?: EnumDocTypeWithAggregatesFilter<"AthleteDocument"> | $Enums.DocType
    file_path?: StringWithAggregatesFilter<"AthleteDocument"> | string
    file_name?: StringWithAggregatesFilter<"AthleteDocument"> | string
    status?: EnumDocStatusWithAggregatesFilter<"AthleteDocument"> | $Enums.DocStatus
    rejection_reason?: StringNullableWithAggregatesFilter<"AthleteDocument"> | string | null
    verified_by?: UuidNullableWithAggregatesFilter<"AthleteDocument"> | string | null
    verified_at?: DateTimeNullableWithAggregatesFilter<"AthleteDocument"> | Date | string | null
    uploaded_at?: DateTimeWithAggregatesFilter<"AthleteDocument"> | Date | string
  }

  export type SwimmingCategoryWhereInput = {
    AND?: SwimmingCategoryWhereInput | SwimmingCategoryWhereInput[]
    OR?: SwimmingCategoryWhereInput[]
    NOT?: SwimmingCategoryWhereInput | SwimmingCategoryWhereInput[]
    id?: UuidFilter<"SwimmingCategory"> | string
    name?: StringFilter<"SwimmingCategory"> | string
    stroke?: StringFilter<"SwimmingCategory"> | string
    distance_meters?: IntFilter<"SwimmingCategory"> | number
    gender?: EnumGenderFilter<"SwimmingCategory"> | $Enums.Gender
    registration_fee?: DecimalFilter<"SwimmingCategory"> | Decimal | DecimalJsLike | number | string
    max_participants?: IntNullableFilter<"SwimmingCategory"> | number | null
    result_visible?: BoolFilter<"SwimmingCategory"> | boolean
    created_at?: DateTimeFilter<"SwimmingCategory"> | Date | string
    registrations?: RegistrationListRelationFilter
    race_heats?: RaceHeatListRelationFilter
    event_books?: EventBookListRelationFilter
  }

  export type SwimmingCategoryOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    stroke?: SortOrder
    distance_meters?: SortOrder
    gender?: SortOrder
    registration_fee?: SortOrder
    max_participants?: SortOrderInput | SortOrder
    result_visible?: SortOrder
    created_at?: SortOrder
    registrations?: RegistrationOrderByRelationAggregateInput
    race_heats?: RaceHeatOrderByRelationAggregateInput
    event_books?: EventBookOrderByRelationAggregateInput
  }

  export type SwimmingCategoryWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: SwimmingCategoryWhereInput | SwimmingCategoryWhereInput[]
    OR?: SwimmingCategoryWhereInput[]
    NOT?: SwimmingCategoryWhereInput | SwimmingCategoryWhereInput[]
    name?: StringFilter<"SwimmingCategory"> | string
    stroke?: StringFilter<"SwimmingCategory"> | string
    distance_meters?: IntFilter<"SwimmingCategory"> | number
    gender?: EnumGenderFilter<"SwimmingCategory"> | $Enums.Gender
    registration_fee?: DecimalFilter<"SwimmingCategory"> | Decimal | DecimalJsLike | number | string
    max_participants?: IntNullableFilter<"SwimmingCategory"> | number | null
    result_visible?: BoolFilter<"SwimmingCategory"> | boolean
    created_at?: DateTimeFilter<"SwimmingCategory"> | Date | string
    registrations?: RegistrationListRelationFilter
    race_heats?: RaceHeatListRelationFilter
    event_books?: EventBookListRelationFilter
  }, "id">

  export type SwimmingCategoryOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    stroke?: SortOrder
    distance_meters?: SortOrder
    gender?: SortOrder
    registration_fee?: SortOrder
    max_participants?: SortOrderInput | SortOrder
    result_visible?: SortOrder
    created_at?: SortOrder
    _count?: SwimmingCategoryCountOrderByAggregateInput
    _avg?: SwimmingCategoryAvgOrderByAggregateInput
    _max?: SwimmingCategoryMaxOrderByAggregateInput
    _min?: SwimmingCategoryMinOrderByAggregateInput
    _sum?: SwimmingCategorySumOrderByAggregateInput
  }

  export type SwimmingCategoryScalarWhereWithAggregatesInput = {
    AND?: SwimmingCategoryScalarWhereWithAggregatesInput | SwimmingCategoryScalarWhereWithAggregatesInput[]
    OR?: SwimmingCategoryScalarWhereWithAggregatesInput[]
    NOT?: SwimmingCategoryScalarWhereWithAggregatesInput | SwimmingCategoryScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"SwimmingCategory"> | string
    name?: StringWithAggregatesFilter<"SwimmingCategory"> | string
    stroke?: StringWithAggregatesFilter<"SwimmingCategory"> | string
    distance_meters?: IntWithAggregatesFilter<"SwimmingCategory"> | number
    gender?: EnumGenderWithAggregatesFilter<"SwimmingCategory"> | $Enums.Gender
    registration_fee?: DecimalWithAggregatesFilter<"SwimmingCategory"> | Decimal | DecimalJsLike | number | string
    max_participants?: IntNullableWithAggregatesFilter<"SwimmingCategory"> | number | null
    result_visible?: BoolWithAggregatesFilter<"SwimmingCategory"> | boolean
    created_at?: DateTimeWithAggregatesFilter<"SwimmingCategory"> | Date | string
  }

  export type AthleteWhereInput = {
    AND?: AthleteWhereInput | AthleteWhereInput[]
    OR?: AthleteWhereInput[]
    NOT?: AthleteWhereInput | AthleteWhereInput[]
    id?: UuidFilter<"Athlete"> | string
    manager_id?: UuidFilter<"Athlete"> | string
    full_name?: StringFilter<"Athlete"> | string
    gender?: EnumGenderFilter<"Athlete"> | $Enums.Gender
    age?: IntFilter<"Athlete"> | number
    student_id?: StringFilter<"Athlete"> | string
    institution?: StringFilter<"Athlete"> | string
    institution_address?: StringFilter<"Athlete"> | string
    city?: StringFilter<"Athlete"> | string
    province?: StringFilter<"Athlete"> | string
    postal_code?: StringFilter<"Athlete"> | string
    institution_type?: StringFilter<"Athlete"> | string
    status?: EnumAthleteStatusFilter<"Athlete"> | $Enums.AthleteStatus
    rejection_reason?: StringNullableFilter<"Athlete"> | string | null
    verified_by?: UuidNullableFilter<"Athlete"> | string | null
    verified_at?: DateTimeNullableFilter<"Athlete"> | Date | string | null
    created_at?: DateTimeFilter<"Athlete"> | Date | string
    manager?: XOR<UserScalarRelationFilter, UserWhereInput>
    verifier?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    documents?: AthleteDocumentListRelationFilter
    registrations?: RegistrationListRelationFilter
  }

  export type AthleteOrderByWithRelationInput = {
    id?: SortOrder
    manager_id?: SortOrder
    full_name?: SortOrder
    gender?: SortOrder
    age?: SortOrder
    student_id?: SortOrder
    institution?: SortOrder
    institution_address?: SortOrder
    city?: SortOrder
    province?: SortOrder
    postal_code?: SortOrder
    institution_type?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrderInput | SortOrder
    verified_by?: SortOrderInput | SortOrder
    verified_at?: SortOrderInput | SortOrder
    created_at?: SortOrder
    manager?: UserOrderByWithRelationInput
    verifier?: UserOrderByWithRelationInput
    documents?: AthleteDocumentOrderByRelationAggregateInput
    registrations?: RegistrationOrderByRelationAggregateInput
  }

  export type AthleteWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: AthleteWhereInput | AthleteWhereInput[]
    OR?: AthleteWhereInput[]
    NOT?: AthleteWhereInput | AthleteWhereInput[]
    manager_id?: UuidFilter<"Athlete"> | string
    full_name?: StringFilter<"Athlete"> | string
    gender?: EnumGenderFilter<"Athlete"> | $Enums.Gender
    age?: IntFilter<"Athlete"> | number
    student_id?: StringFilter<"Athlete"> | string
    institution?: StringFilter<"Athlete"> | string
    institution_address?: StringFilter<"Athlete"> | string
    city?: StringFilter<"Athlete"> | string
    province?: StringFilter<"Athlete"> | string
    postal_code?: StringFilter<"Athlete"> | string
    institution_type?: StringFilter<"Athlete"> | string
    status?: EnumAthleteStatusFilter<"Athlete"> | $Enums.AthleteStatus
    rejection_reason?: StringNullableFilter<"Athlete"> | string | null
    verified_by?: UuidNullableFilter<"Athlete"> | string | null
    verified_at?: DateTimeNullableFilter<"Athlete"> | Date | string | null
    created_at?: DateTimeFilter<"Athlete"> | Date | string
    manager?: XOR<UserScalarRelationFilter, UserWhereInput>
    verifier?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    documents?: AthleteDocumentListRelationFilter
    registrations?: RegistrationListRelationFilter
  }, "id">

  export type AthleteOrderByWithAggregationInput = {
    id?: SortOrder
    manager_id?: SortOrder
    full_name?: SortOrder
    gender?: SortOrder
    age?: SortOrder
    student_id?: SortOrder
    institution?: SortOrder
    institution_address?: SortOrder
    city?: SortOrder
    province?: SortOrder
    postal_code?: SortOrder
    institution_type?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrderInput | SortOrder
    verified_by?: SortOrderInput | SortOrder
    verified_at?: SortOrderInput | SortOrder
    created_at?: SortOrder
    _count?: AthleteCountOrderByAggregateInput
    _avg?: AthleteAvgOrderByAggregateInput
    _max?: AthleteMaxOrderByAggregateInput
    _min?: AthleteMinOrderByAggregateInput
    _sum?: AthleteSumOrderByAggregateInput
  }

  export type AthleteScalarWhereWithAggregatesInput = {
    AND?: AthleteScalarWhereWithAggregatesInput | AthleteScalarWhereWithAggregatesInput[]
    OR?: AthleteScalarWhereWithAggregatesInput[]
    NOT?: AthleteScalarWhereWithAggregatesInput | AthleteScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"Athlete"> | string
    manager_id?: UuidWithAggregatesFilter<"Athlete"> | string
    full_name?: StringWithAggregatesFilter<"Athlete"> | string
    gender?: EnumGenderWithAggregatesFilter<"Athlete"> | $Enums.Gender
    age?: IntWithAggregatesFilter<"Athlete"> | number
    student_id?: StringWithAggregatesFilter<"Athlete"> | string
    institution?: StringWithAggregatesFilter<"Athlete"> | string
    institution_address?: StringWithAggregatesFilter<"Athlete"> | string
    city?: StringWithAggregatesFilter<"Athlete"> | string
    province?: StringWithAggregatesFilter<"Athlete"> | string
    postal_code?: StringWithAggregatesFilter<"Athlete"> | string
    institution_type?: StringWithAggregatesFilter<"Athlete"> | string
    status?: EnumAthleteStatusWithAggregatesFilter<"Athlete"> | $Enums.AthleteStatus
    rejection_reason?: StringNullableWithAggregatesFilter<"Athlete"> | string | null
    verified_by?: UuidNullableWithAggregatesFilter<"Athlete"> | string | null
    verified_at?: DateTimeNullableWithAggregatesFilter<"Athlete"> | Date | string | null
    created_at?: DateTimeWithAggregatesFilter<"Athlete"> | Date | string
  }

  export type RegistrationWhereInput = {
    AND?: RegistrationWhereInput | RegistrationWhereInput[]
    OR?: RegistrationWhereInput[]
    NOT?: RegistrationWhereInput | RegistrationWhereInput[]
    id?: UuidFilter<"Registration"> | string
    athlete_id?: UuidFilter<"Registration"> | string
    category_id?: UuidFilter<"Registration"> | string
    manager_id?: UuidFilter<"Registration"> | string
    bib_number?: StringNullableFilter<"Registration"> | string | null
    status?: EnumRegistrationStatusFilter<"Registration"> | $Enums.RegistrationStatus
    fee_amount?: DecimalFilter<"Registration"> | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFilter<"Registration"> | Date | string
    seed_time?: StringFilter<"Registration"> | string
    athlete?: XOR<AthleteScalarRelationFilter, AthleteWhereInput>
    category?: XOR<SwimmingCategoryScalarRelationFilter, SwimmingCategoryWhereInput>
    manager?: XOR<UserScalarRelationFilter, UserWhereInput>
    payment?: XOR<PaymentNullableScalarRelationFilter, PaymentWhereInput> | null
    race_results?: RaceResultListRelationFilter
  }

  export type RegistrationOrderByWithRelationInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    category_id?: SortOrder
    manager_id?: SortOrder
    bib_number?: SortOrderInput | SortOrder
    status?: SortOrder
    fee_amount?: SortOrder
    registered_at?: SortOrder
    seed_time?: SortOrder
    athlete?: AthleteOrderByWithRelationInput
    category?: SwimmingCategoryOrderByWithRelationInput
    manager?: UserOrderByWithRelationInput
    payment?: PaymentOrderByWithRelationInput
    race_results?: RaceResultOrderByRelationAggregateInput
  }

  export type RegistrationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: RegistrationWhereInput | RegistrationWhereInput[]
    OR?: RegistrationWhereInput[]
    NOT?: RegistrationWhereInput | RegistrationWhereInput[]
    athlete_id?: UuidFilter<"Registration"> | string
    category_id?: UuidFilter<"Registration"> | string
    manager_id?: UuidFilter<"Registration"> | string
    bib_number?: StringNullableFilter<"Registration"> | string | null
    status?: EnumRegistrationStatusFilter<"Registration"> | $Enums.RegistrationStatus
    fee_amount?: DecimalFilter<"Registration"> | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFilter<"Registration"> | Date | string
    seed_time?: StringFilter<"Registration"> | string
    athlete?: XOR<AthleteScalarRelationFilter, AthleteWhereInput>
    category?: XOR<SwimmingCategoryScalarRelationFilter, SwimmingCategoryWhereInput>
    manager?: XOR<UserScalarRelationFilter, UserWhereInput>
    payment?: XOR<PaymentNullableScalarRelationFilter, PaymentWhereInput> | null
    race_results?: RaceResultListRelationFilter
  }, "id">

  export type RegistrationOrderByWithAggregationInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    category_id?: SortOrder
    manager_id?: SortOrder
    bib_number?: SortOrderInput | SortOrder
    status?: SortOrder
    fee_amount?: SortOrder
    registered_at?: SortOrder
    seed_time?: SortOrder
    _count?: RegistrationCountOrderByAggregateInput
    _avg?: RegistrationAvgOrderByAggregateInput
    _max?: RegistrationMaxOrderByAggregateInput
    _min?: RegistrationMinOrderByAggregateInput
    _sum?: RegistrationSumOrderByAggregateInput
  }

  export type RegistrationScalarWhereWithAggregatesInput = {
    AND?: RegistrationScalarWhereWithAggregatesInput | RegistrationScalarWhereWithAggregatesInput[]
    OR?: RegistrationScalarWhereWithAggregatesInput[]
    NOT?: RegistrationScalarWhereWithAggregatesInput | RegistrationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"Registration"> | string
    athlete_id?: UuidWithAggregatesFilter<"Registration"> | string
    category_id?: UuidWithAggregatesFilter<"Registration"> | string
    manager_id?: UuidWithAggregatesFilter<"Registration"> | string
    bib_number?: StringNullableWithAggregatesFilter<"Registration"> | string | null
    status?: EnumRegistrationStatusWithAggregatesFilter<"Registration"> | $Enums.RegistrationStatus
    fee_amount?: DecimalWithAggregatesFilter<"Registration"> | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeWithAggregatesFilter<"Registration"> | Date | string
    seed_time?: StringWithAggregatesFilter<"Registration"> | string
  }

  export type PaymentWhereInput = {
    AND?: PaymentWhereInput | PaymentWhereInput[]
    OR?: PaymentWhereInput[]
    NOT?: PaymentWhereInput | PaymentWhereInput[]
    id?: UuidFilter<"Payment"> | string
    registration_id?: UuidFilter<"Payment"> | string
    manager_id?: UuidFilter<"Payment"> | string
    amount?: DecimalFilter<"Payment"> | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFilter<"Payment"> | string
    status?: EnumPaymentStatusFilter<"Payment"> | $Enums.PaymentStatus
    rejection_reason?: StringNullableFilter<"Payment"> | string | null
    verified_by?: UuidNullableFilter<"Payment"> | string | null
    verified_at?: DateTimeNullableFilter<"Payment"> | Date | string | null
    submitted_at?: DateTimeFilter<"Payment"> | Date | string
    registration?: XOR<RegistrationScalarRelationFilter, RegistrationWhereInput>
    manager?: XOR<UserScalarRelationFilter, UserWhereInput>
    verifier?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }

  export type PaymentOrderByWithRelationInput = {
    id?: SortOrder
    registration_id?: SortOrder
    manager_id?: SortOrder
    amount?: SortOrder
    screenshot_path?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrderInput | SortOrder
    verified_by?: SortOrderInput | SortOrder
    verified_at?: SortOrderInput | SortOrder
    submitted_at?: SortOrder
    registration?: RegistrationOrderByWithRelationInput
    manager?: UserOrderByWithRelationInput
    verifier?: UserOrderByWithRelationInput
  }

  export type PaymentWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    registration_id?: string
    AND?: PaymentWhereInput | PaymentWhereInput[]
    OR?: PaymentWhereInput[]
    NOT?: PaymentWhereInput | PaymentWhereInput[]
    manager_id?: UuidFilter<"Payment"> | string
    amount?: DecimalFilter<"Payment"> | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFilter<"Payment"> | string
    status?: EnumPaymentStatusFilter<"Payment"> | $Enums.PaymentStatus
    rejection_reason?: StringNullableFilter<"Payment"> | string | null
    verified_by?: UuidNullableFilter<"Payment"> | string | null
    verified_at?: DateTimeNullableFilter<"Payment"> | Date | string | null
    submitted_at?: DateTimeFilter<"Payment"> | Date | string
    registration?: XOR<RegistrationScalarRelationFilter, RegistrationWhereInput>
    manager?: XOR<UserScalarRelationFilter, UserWhereInput>
    verifier?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }, "id" | "registration_id">

  export type PaymentOrderByWithAggregationInput = {
    id?: SortOrder
    registration_id?: SortOrder
    manager_id?: SortOrder
    amount?: SortOrder
    screenshot_path?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrderInput | SortOrder
    verified_by?: SortOrderInput | SortOrder
    verified_at?: SortOrderInput | SortOrder
    submitted_at?: SortOrder
    _count?: PaymentCountOrderByAggregateInput
    _avg?: PaymentAvgOrderByAggregateInput
    _max?: PaymentMaxOrderByAggregateInput
    _min?: PaymentMinOrderByAggregateInput
    _sum?: PaymentSumOrderByAggregateInput
  }

  export type PaymentScalarWhereWithAggregatesInput = {
    AND?: PaymentScalarWhereWithAggregatesInput | PaymentScalarWhereWithAggregatesInput[]
    OR?: PaymentScalarWhereWithAggregatesInput[]
    NOT?: PaymentScalarWhereWithAggregatesInput | PaymentScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"Payment"> | string
    registration_id?: UuidWithAggregatesFilter<"Payment"> | string
    manager_id?: UuidWithAggregatesFilter<"Payment"> | string
    amount?: DecimalWithAggregatesFilter<"Payment"> | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringWithAggregatesFilter<"Payment"> | string
    status?: EnumPaymentStatusWithAggregatesFilter<"Payment"> | $Enums.PaymentStatus
    rejection_reason?: StringNullableWithAggregatesFilter<"Payment"> | string | null
    verified_by?: UuidNullableWithAggregatesFilter<"Payment"> | string | null
    verified_at?: DateTimeNullableWithAggregatesFilter<"Payment"> | Date | string | null
    submitted_at?: DateTimeWithAggregatesFilter<"Payment"> | Date | string
  }

  export type RaceHeatWhereInput = {
    AND?: RaceHeatWhereInput | RaceHeatWhereInput[]
    OR?: RaceHeatWhereInput[]
    NOT?: RaceHeatWhereInput | RaceHeatWhereInput[]
    id?: UuidFilter<"RaceHeat"> | string
    category_id?: UuidFilter<"RaceHeat"> | string
    heat_number?: IntFilter<"RaceHeat"> | number
    assigned_referee_id?: UuidNullableFilter<"RaceHeat"> | string | null
    status?: EnumHeatStatusFilter<"RaceHeat"> | $Enums.HeatStatus
    scheduled_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    started_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    finished_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    category?: XOR<SwimmingCategoryScalarRelationFilter, SwimmingCategoryWhereInput>
    assigned_referee?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    results?: RaceResultListRelationFilter
  }

  export type RaceHeatOrderByWithRelationInput = {
    id?: SortOrder
    category_id?: SortOrder
    heat_number?: SortOrder
    assigned_referee_id?: SortOrderInput | SortOrder
    status?: SortOrder
    scheduled_at?: SortOrderInput | SortOrder
    started_at?: SortOrderInput | SortOrder
    finished_at?: SortOrderInput | SortOrder
    category?: SwimmingCategoryOrderByWithRelationInput
    assigned_referee?: UserOrderByWithRelationInput
    results?: RaceResultOrderByRelationAggregateInput
  }

  export type RaceHeatWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: RaceHeatWhereInput | RaceHeatWhereInput[]
    OR?: RaceHeatWhereInput[]
    NOT?: RaceHeatWhereInput | RaceHeatWhereInput[]
    category_id?: UuidFilter<"RaceHeat"> | string
    heat_number?: IntFilter<"RaceHeat"> | number
    assigned_referee_id?: UuidNullableFilter<"RaceHeat"> | string | null
    status?: EnumHeatStatusFilter<"RaceHeat"> | $Enums.HeatStatus
    scheduled_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    started_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    finished_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    category?: XOR<SwimmingCategoryScalarRelationFilter, SwimmingCategoryWhereInput>
    assigned_referee?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
    results?: RaceResultListRelationFilter
  }, "id">

  export type RaceHeatOrderByWithAggregationInput = {
    id?: SortOrder
    category_id?: SortOrder
    heat_number?: SortOrder
    assigned_referee_id?: SortOrderInput | SortOrder
    status?: SortOrder
    scheduled_at?: SortOrderInput | SortOrder
    started_at?: SortOrderInput | SortOrder
    finished_at?: SortOrderInput | SortOrder
    _count?: RaceHeatCountOrderByAggregateInput
    _avg?: RaceHeatAvgOrderByAggregateInput
    _max?: RaceHeatMaxOrderByAggregateInput
    _min?: RaceHeatMinOrderByAggregateInput
    _sum?: RaceHeatSumOrderByAggregateInput
  }

  export type RaceHeatScalarWhereWithAggregatesInput = {
    AND?: RaceHeatScalarWhereWithAggregatesInput | RaceHeatScalarWhereWithAggregatesInput[]
    OR?: RaceHeatScalarWhereWithAggregatesInput[]
    NOT?: RaceHeatScalarWhereWithAggregatesInput | RaceHeatScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"RaceHeat"> | string
    category_id?: UuidWithAggregatesFilter<"RaceHeat"> | string
    heat_number?: IntWithAggregatesFilter<"RaceHeat"> | number
    assigned_referee_id?: UuidNullableWithAggregatesFilter<"RaceHeat"> | string | null
    status?: EnumHeatStatusWithAggregatesFilter<"RaceHeat"> | $Enums.HeatStatus
    scheduled_at?: DateTimeNullableWithAggregatesFilter<"RaceHeat"> | Date | string | null
    started_at?: DateTimeNullableWithAggregatesFilter<"RaceHeat"> | Date | string | null
    finished_at?: DateTimeNullableWithAggregatesFilter<"RaceHeat"> | Date | string | null
  }

  export type RaceResultWhereInput = {
    AND?: RaceResultWhereInput | RaceResultWhereInput[]
    OR?: RaceResultWhereInput[]
    NOT?: RaceResultWhereInput | RaceResultWhereInput[]
    id?: UuidFilter<"RaceResult"> | string
    heat_id?: UuidFilter<"RaceResult"> | string
    registration_id?: UuidFilter<"RaceResult"> | string
    lane_number?: IntFilter<"RaceResult"> | number
    finish_position?: IntNullableFilter<"RaceResult"> | number | null
    finish_time?: StringNullableFilter<"RaceResult"> | string | null
    is_disqualified?: BoolFilter<"RaceResult"> | boolean
    disqualification_reason?: StringNullableFilter<"RaceResult"> | string | null
    recorded_by?: UuidNullableFilter<"RaceResult"> | string | null
    recorded_at?: DateTimeFilter<"RaceResult"> | Date | string
    heat?: XOR<RaceHeatScalarRelationFilter, RaceHeatWhereInput>
    registration?: XOR<RegistrationScalarRelationFilter, RegistrationWhereInput>
    recorder?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }

  export type RaceResultOrderByWithRelationInput = {
    id?: SortOrder
    heat_id?: SortOrder
    registration_id?: SortOrder
    lane_number?: SortOrder
    finish_position?: SortOrderInput | SortOrder
    finish_time?: SortOrderInput | SortOrder
    is_disqualified?: SortOrder
    disqualification_reason?: SortOrderInput | SortOrder
    recorded_by?: SortOrderInput | SortOrder
    recorded_at?: SortOrder
    heat?: RaceHeatOrderByWithRelationInput
    registration?: RegistrationOrderByWithRelationInput
    recorder?: UserOrderByWithRelationInput
  }

  export type RaceResultWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: RaceResultWhereInput | RaceResultWhereInput[]
    OR?: RaceResultWhereInput[]
    NOT?: RaceResultWhereInput | RaceResultWhereInput[]
    heat_id?: UuidFilter<"RaceResult"> | string
    registration_id?: UuidFilter<"RaceResult"> | string
    lane_number?: IntFilter<"RaceResult"> | number
    finish_position?: IntNullableFilter<"RaceResult"> | number | null
    finish_time?: StringNullableFilter<"RaceResult"> | string | null
    is_disqualified?: BoolFilter<"RaceResult"> | boolean
    disqualification_reason?: StringNullableFilter<"RaceResult"> | string | null
    recorded_by?: UuidNullableFilter<"RaceResult"> | string | null
    recorded_at?: DateTimeFilter<"RaceResult"> | Date | string
    heat?: XOR<RaceHeatScalarRelationFilter, RaceHeatWhereInput>
    registration?: XOR<RegistrationScalarRelationFilter, RegistrationWhereInput>
    recorder?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }, "id">

  export type RaceResultOrderByWithAggregationInput = {
    id?: SortOrder
    heat_id?: SortOrder
    registration_id?: SortOrder
    lane_number?: SortOrder
    finish_position?: SortOrderInput | SortOrder
    finish_time?: SortOrderInput | SortOrder
    is_disqualified?: SortOrder
    disqualification_reason?: SortOrderInput | SortOrder
    recorded_by?: SortOrderInput | SortOrder
    recorded_at?: SortOrder
    _count?: RaceResultCountOrderByAggregateInput
    _avg?: RaceResultAvgOrderByAggregateInput
    _max?: RaceResultMaxOrderByAggregateInput
    _min?: RaceResultMinOrderByAggregateInput
    _sum?: RaceResultSumOrderByAggregateInput
  }

  export type RaceResultScalarWhereWithAggregatesInput = {
    AND?: RaceResultScalarWhereWithAggregatesInput | RaceResultScalarWhereWithAggregatesInput[]
    OR?: RaceResultScalarWhereWithAggregatesInput[]
    NOT?: RaceResultScalarWhereWithAggregatesInput | RaceResultScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"RaceResult"> | string
    heat_id?: UuidWithAggregatesFilter<"RaceResult"> | string
    registration_id?: UuidWithAggregatesFilter<"RaceResult"> | string
    lane_number?: IntWithAggregatesFilter<"RaceResult"> | number
    finish_position?: IntNullableWithAggregatesFilter<"RaceResult"> | number | null
    finish_time?: StringNullableWithAggregatesFilter<"RaceResult"> | string | null
    is_disqualified?: BoolWithAggregatesFilter<"RaceResult"> | boolean
    disqualification_reason?: StringNullableWithAggregatesFilter<"RaceResult"> | string | null
    recorded_by?: UuidNullableWithAggregatesFilter<"RaceResult"> | string | null
    recorded_at?: DateTimeWithAggregatesFilter<"RaceResult"> | Date | string
  }

  export type NotificationWhereInput = {
    AND?: NotificationWhereInput | NotificationWhereInput[]
    OR?: NotificationWhereInput[]
    NOT?: NotificationWhereInput | NotificationWhereInput[]
    id?: UuidFilter<"Notification"> | string
    recipient_id?: UuidFilter<"Notification"> | string
    sender_id?: UuidNullableFilter<"Notification"> | string | null
    title?: StringFilter<"Notification"> | string
    message?: StringFilter<"Notification"> | string
    type?: EnumNotifTypeFilter<"Notification"> | $Enums.NotifType
    related_entity_id?: UuidNullableFilter<"Notification"> | string | null
    is_read?: BoolFilter<"Notification"> | boolean
    sent_at?: DateTimeFilter<"Notification"> | Date | string
    recipient?: XOR<UserScalarRelationFilter, UserWhereInput>
    sender?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }

  export type NotificationOrderByWithRelationInput = {
    id?: SortOrder
    recipient_id?: SortOrder
    sender_id?: SortOrderInput | SortOrder
    title?: SortOrder
    message?: SortOrder
    type?: SortOrder
    related_entity_id?: SortOrderInput | SortOrder
    is_read?: SortOrder
    sent_at?: SortOrder
    recipient?: UserOrderByWithRelationInput
    sender?: UserOrderByWithRelationInput
  }

  export type NotificationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: NotificationWhereInput | NotificationWhereInput[]
    OR?: NotificationWhereInput[]
    NOT?: NotificationWhereInput | NotificationWhereInput[]
    recipient_id?: UuidFilter<"Notification"> | string
    sender_id?: UuidNullableFilter<"Notification"> | string | null
    title?: StringFilter<"Notification"> | string
    message?: StringFilter<"Notification"> | string
    type?: EnumNotifTypeFilter<"Notification"> | $Enums.NotifType
    related_entity_id?: UuidNullableFilter<"Notification"> | string | null
    is_read?: BoolFilter<"Notification"> | boolean
    sent_at?: DateTimeFilter<"Notification"> | Date | string
    recipient?: XOR<UserScalarRelationFilter, UserWhereInput>
    sender?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }, "id">

  export type NotificationOrderByWithAggregationInput = {
    id?: SortOrder
    recipient_id?: SortOrder
    sender_id?: SortOrderInput | SortOrder
    title?: SortOrder
    message?: SortOrder
    type?: SortOrder
    related_entity_id?: SortOrderInput | SortOrder
    is_read?: SortOrder
    sent_at?: SortOrder
    _count?: NotificationCountOrderByAggregateInput
    _max?: NotificationMaxOrderByAggregateInput
    _min?: NotificationMinOrderByAggregateInput
  }

  export type NotificationScalarWhereWithAggregatesInput = {
    AND?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[]
    OR?: NotificationScalarWhereWithAggregatesInput[]
    NOT?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"Notification"> | string
    recipient_id?: UuidWithAggregatesFilter<"Notification"> | string
    sender_id?: UuidNullableWithAggregatesFilter<"Notification"> | string | null
    title?: StringWithAggregatesFilter<"Notification"> | string
    message?: StringWithAggregatesFilter<"Notification"> | string
    type?: EnumNotifTypeWithAggregatesFilter<"Notification"> | $Enums.NotifType
    related_entity_id?: UuidNullableWithAggregatesFilter<"Notification"> | string | null
    is_read?: BoolWithAggregatesFilter<"Notification"> | boolean
    sent_at?: DateTimeWithAggregatesFilter<"Notification"> | Date | string
  }

  export type EventBookWhereInput = {
    AND?: EventBookWhereInput | EventBookWhereInput[]
    OR?: EventBookWhereInput[]
    NOT?: EventBookWhereInput | EventBookWhereInput[]
    id?: UuidFilter<"EventBook"> | string
    type?: EnumBookTypeFilter<"EventBook"> | $Enums.BookType
    category_id?: UuidFilter<"EventBook"> | string
    is_visible_to_manager?: BoolFilter<"EventBook"> | boolean
    is_curated?: BoolFilter<"EventBook"> | boolean
    exported_pdf_path?: StringNullableFilter<"EventBook"> | string | null
    curated_by?: UuidNullableFilter<"EventBook"> | string | null
    curated_at?: DateTimeNullableFilter<"EventBook"> | Date | string | null
    updated_at?: DateTimeFilter<"EventBook"> | Date | string
    category?: XOR<SwimmingCategoryScalarRelationFilter, SwimmingCategoryWhereInput>
    curator?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }

  export type EventBookOrderByWithRelationInput = {
    id?: SortOrder
    type?: SortOrder
    category_id?: SortOrder
    is_visible_to_manager?: SortOrder
    is_curated?: SortOrder
    exported_pdf_path?: SortOrderInput | SortOrder
    curated_by?: SortOrderInput | SortOrder
    curated_at?: SortOrderInput | SortOrder
    updated_at?: SortOrder
    category?: SwimmingCategoryOrderByWithRelationInput
    curator?: UserOrderByWithRelationInput
  }

  export type EventBookWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: EventBookWhereInput | EventBookWhereInput[]
    OR?: EventBookWhereInput[]
    NOT?: EventBookWhereInput | EventBookWhereInput[]
    type?: EnumBookTypeFilter<"EventBook"> | $Enums.BookType
    category_id?: UuidFilter<"EventBook"> | string
    is_visible_to_manager?: BoolFilter<"EventBook"> | boolean
    is_curated?: BoolFilter<"EventBook"> | boolean
    exported_pdf_path?: StringNullableFilter<"EventBook"> | string | null
    curated_by?: UuidNullableFilter<"EventBook"> | string | null
    curated_at?: DateTimeNullableFilter<"EventBook"> | Date | string | null
    updated_at?: DateTimeFilter<"EventBook"> | Date | string
    category?: XOR<SwimmingCategoryScalarRelationFilter, SwimmingCategoryWhereInput>
    curator?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }, "id">

  export type EventBookOrderByWithAggregationInput = {
    id?: SortOrder
    type?: SortOrder
    category_id?: SortOrder
    is_visible_to_manager?: SortOrder
    is_curated?: SortOrder
    exported_pdf_path?: SortOrderInput | SortOrder
    curated_by?: SortOrderInput | SortOrder
    curated_at?: SortOrderInput | SortOrder
    updated_at?: SortOrder
    _count?: EventBookCountOrderByAggregateInput
    _max?: EventBookMaxOrderByAggregateInput
    _min?: EventBookMinOrderByAggregateInput
  }

  export type EventBookScalarWhereWithAggregatesInput = {
    AND?: EventBookScalarWhereWithAggregatesInput | EventBookScalarWhereWithAggregatesInput[]
    OR?: EventBookScalarWhereWithAggregatesInput[]
    NOT?: EventBookScalarWhereWithAggregatesInput | EventBookScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"EventBook"> | string
    type?: EnumBookTypeWithAggregatesFilter<"EventBook"> | $Enums.BookType
    category_id?: UuidWithAggregatesFilter<"EventBook"> | string
    is_visible_to_manager?: BoolWithAggregatesFilter<"EventBook"> | boolean
    is_curated?: BoolWithAggregatesFilter<"EventBook"> | boolean
    exported_pdf_path?: StringNullableWithAggregatesFilter<"EventBook"> | string | null
    curated_by?: UuidNullableWithAggregatesFilter<"EventBook"> | string | null
    curated_at?: DateTimeNullableWithAggregatesFilter<"EventBook"> | Date | string | null
    updated_at?: DateTimeWithAggregatesFilter<"EventBook"> | Date | string
  }

  export type UserCreateInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type UserCreateManyInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type UserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteDocumentCreateInput = {
    id?: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
    athlete: AthleteCreateNestedOneWithoutDocumentsInput
    verifier?: UserCreateNestedOneWithoutVerified_docsInput
  }

  export type AthleteDocumentUncheckedCreateInput = {
    id?: string
    athlete_id: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
  }

  export type AthleteDocumentUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
    athlete?: AthleteUpdateOneRequiredWithoutDocumentsNestedInput
    verifier?: UserUpdateOneWithoutVerified_docsNestedInput
  }

  export type AthleteDocumentUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteDocumentCreateManyInput = {
    id?: string
    athlete_id: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
  }

  export type AthleteDocumentUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteDocumentUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SwimmingCategoryCreateInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    registrations?: RegistrationCreateNestedManyWithoutCategoryInput
    race_heats?: RaceHeatCreateNestedManyWithoutCategoryInput
    event_books?: EventBookCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryUncheckedCreateInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    registrations?: RegistrationUncheckedCreateNestedManyWithoutCategoryInput
    race_heats?: RaceHeatUncheckedCreateNestedManyWithoutCategoryInput
    event_books?: EventBookUncheckedCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registrations?: RegistrationUpdateManyWithoutCategoryNestedInput
    race_heats?: RaceHeatUpdateManyWithoutCategoryNestedInput
    event_books?: EventBookUpdateManyWithoutCategoryNestedInput
  }

  export type SwimmingCategoryUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registrations?: RegistrationUncheckedUpdateManyWithoutCategoryNestedInput
    race_heats?: RaceHeatUncheckedUpdateManyWithoutCategoryNestedInput
    event_books?: EventBookUncheckedUpdateManyWithoutCategoryNestedInput
  }

  export type SwimmingCategoryCreateManyInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
  }

  export type SwimmingCategoryUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SwimmingCategoryUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteCreateInput = {
    id?: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    manager: UserCreateNestedOneWithoutAthletesInput
    verifier?: UserCreateNestedOneWithoutVerified_athletesInput
    documents?: AthleteDocumentCreateNestedManyWithoutAthleteInput
    registrations?: RegistrationCreateNestedManyWithoutAthleteInput
  }

  export type AthleteUncheckedCreateInput = {
    id?: string
    manager_id: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    documents?: AthleteDocumentUncheckedCreateNestedManyWithoutAthleteInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutAthleteInput
  }

  export type AthleteUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    manager?: UserUpdateOneRequiredWithoutAthletesNestedInput
    verifier?: UserUpdateOneWithoutVerified_athletesNestedInput
    documents?: AthleteDocumentUpdateManyWithoutAthleteNestedInput
    registrations?: RegistrationUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    documents?: AthleteDocumentUncheckedUpdateManyWithoutAthleteNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteCreateManyInput = {
    id?: string
    manager_id: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
  }

  export type AthleteUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RegistrationCreateInput = {
    id?: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    athlete: AthleteCreateNestedOneWithoutRegistrationsInput
    category: SwimmingCategoryCreateNestedOneWithoutRegistrationsInput
    manager: UserCreateNestedOneWithoutRegistrationsInput
    payment?: PaymentCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationUncheckedCreateInput = {
    id?: string
    athlete_id: string
    category_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    payment?: PaymentUncheckedCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultUncheckedCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    athlete?: AthleteUpdateOneRequiredWithoutRegistrationsNestedInput
    category?: SwimmingCategoryUpdateOneRequiredWithoutRegistrationsNestedInput
    manager?: UserUpdateOneRequiredWithoutRegistrationsNestedInput
    payment?: PaymentUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    payment?: PaymentUncheckedUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUncheckedUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationCreateManyInput = {
    id?: string
    athlete_id: string
    category_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
  }

  export type RegistrationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
  }

  export type RegistrationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
  }

  export type PaymentCreateInput = {
    id?: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
    registration: RegistrationCreateNestedOneWithoutPaymentInput
    manager: UserCreateNestedOneWithoutPaymentsInput
    verifier?: UserCreateNestedOneWithoutVerified_paymentsInput
  }

  export type PaymentUncheckedCreateInput = {
    id?: string
    registration_id: string
    manager_id: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
  }

  export type PaymentUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registration?: RegistrationUpdateOneRequiredWithoutPaymentNestedInput
    manager?: UserUpdateOneRequiredWithoutPaymentsNestedInput
    verifier?: UserUpdateOneWithoutVerified_paymentsNestedInput
  }

  export type PaymentUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PaymentCreateManyInput = {
    id?: string
    registration_id: string
    manager_id: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
  }

  export type PaymentUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PaymentUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceHeatCreateInput = {
    id?: string
    heat_number: number
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
    category: SwimmingCategoryCreateNestedOneWithoutRace_heatsInput
    assigned_referee?: UserCreateNestedOneWithoutAssigned_heatsInput
    results?: RaceResultCreateNestedManyWithoutHeatInput
  }

  export type RaceHeatUncheckedCreateInput = {
    id?: string
    category_id: string
    heat_number: number
    assigned_referee_id?: string | null
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
    results?: RaceResultUncheckedCreateNestedManyWithoutHeatInput
  }

  export type RaceHeatUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    category?: SwimmingCategoryUpdateOneRequiredWithoutRace_heatsNestedInput
    assigned_referee?: UserUpdateOneWithoutAssigned_heatsNestedInput
    results?: RaceResultUpdateManyWithoutHeatNestedInput
  }

  export type RaceHeatUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    assigned_referee_id?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    results?: RaceResultUncheckedUpdateManyWithoutHeatNestedInput
  }

  export type RaceHeatCreateManyInput = {
    id?: string
    category_id: string
    heat_number: number
    assigned_referee_id?: string | null
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
  }

  export type RaceHeatUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type RaceHeatUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    assigned_referee_id?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type RaceResultCreateInput = {
    id?: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_at?: Date | string
    heat: RaceHeatCreateNestedOneWithoutResultsInput
    registration: RegistrationCreateNestedOneWithoutRace_resultsInput
    recorder?: UserCreateNestedOneWithoutRecorded_resultsInput
  }

  export type RaceResultUncheckedCreateInput = {
    id?: string
    heat_id: string
    registration_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_by?: string | null
    recorded_at?: Date | string
  }

  export type RaceResultUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
    heat?: RaceHeatUpdateOneRequiredWithoutResultsNestedInput
    registration?: RegistrationUpdateOneRequiredWithoutRace_resultsNestedInput
    recorder?: UserUpdateOneWithoutRecorded_resultsNestedInput
  }

  export type RaceResultUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_by?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceResultCreateManyInput = {
    id?: string
    heat_id: string
    registration_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_by?: string | null
    recorded_at?: Date | string
  }

  export type RaceResultUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceResultUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_by?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationCreateInput = {
    id?: string
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
    recipient: UserCreateNestedOneWithoutNotificationsInput
    sender?: UserCreateNestedOneWithoutSent_notificationsInput
  }

  export type NotificationUncheckedCreateInput = {
    id?: string
    recipient_id: string
    sender_id?: string | null
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
  }

  export type NotificationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
    recipient?: UserUpdateOneRequiredWithoutNotificationsNestedInput
    sender?: UserUpdateOneWithoutSent_notificationsNestedInput
  }

  export type NotificationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    recipient_id?: StringFieldUpdateOperationsInput | string
    sender_id?: NullableStringFieldUpdateOperationsInput | string | null
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationCreateManyInput = {
    id?: string
    recipient_id: string
    sender_id?: string | null
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
  }

  export type NotificationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    recipient_id?: StringFieldUpdateOperationsInput | string
    sender_id?: NullableStringFieldUpdateOperationsInput | string | null
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventBookCreateInput = {
    id?: string
    type: $Enums.BookType
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
    category: SwimmingCategoryCreateNestedOneWithoutEvent_booksInput
    curator?: UserCreateNestedOneWithoutCurated_booksInput
  }

  export type EventBookUncheckedCreateInput = {
    id?: string
    type: $Enums.BookType
    category_id: string
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_by?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
  }

  export type EventBookUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    category?: SwimmingCategoryUpdateOneRequiredWithoutEvent_booksNestedInput
    curator?: UserUpdateOneWithoutCurated_booksNestedInput
  }

  export type EventBookUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    category_id?: StringFieldUpdateOperationsInput | string
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_by?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventBookCreateManyInput = {
    id?: string
    type: $Enums.BookType
    category_id: string
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_by?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
  }

  export type EventBookUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventBookUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    category_id?: StringFieldUpdateOperationsInput | string
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_by?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UuidFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidFilter<$PrismaModel> | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type EnumRoleFilter<$PrismaModel = never> = {
    equals?: $Enums.Role | EnumRoleFieldRefInput<$PrismaModel>
    in?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumRoleFilter<$PrismaModel> | $Enums.Role
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type UuidNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidNullableFilter<$PrismaModel> | string | null
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type UserNullableScalarRelationFilter = {
    is?: UserWhereInput | null
    isNot?: UserWhereInput | null
  }

  export type UserListRelationFilter = {
    every?: UserWhereInput
    some?: UserWhereInput
    none?: UserWhereInput
  }

  export type AthleteListRelationFilter = {
    every?: AthleteWhereInput
    some?: AthleteWhereInput
    none?: AthleteWhereInput
  }

  export type RegistrationListRelationFilter = {
    every?: RegistrationWhereInput
    some?: RegistrationWhereInput
    none?: RegistrationWhereInput
  }

  export type PaymentListRelationFilter = {
    every?: PaymentWhereInput
    some?: PaymentWhereInput
    none?: PaymentWhereInput
  }

  export type RaceHeatListRelationFilter = {
    every?: RaceHeatWhereInput
    some?: RaceHeatWhereInput
    none?: RaceHeatWhereInput
  }

  export type RaceResultListRelationFilter = {
    every?: RaceResultWhereInput
    some?: RaceResultWhereInput
    none?: RaceResultWhereInput
  }

  export type NotificationListRelationFilter = {
    every?: NotificationWhereInput
    some?: NotificationWhereInput
    none?: NotificationWhereInput
  }

  export type AthleteDocumentListRelationFilter = {
    every?: AthleteDocumentWhereInput
    some?: AthleteDocumentWhereInput
    none?: AthleteDocumentWhereInput
  }

  export type EventBookListRelationFilter = {
    every?: EventBookWhereInput
    some?: EventBookWhereInput
    none?: EventBookWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type UserOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type AthleteOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type RegistrationOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type PaymentOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type RaceHeatOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type RaceResultOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type NotificationOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type AthleteDocumentOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type EventBookOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type UserCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    username?: SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    role?: SortOrder
    institution?: SortOrder
    is_active?: SortOrder
    created_by?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type UserMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    username?: SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    role?: SortOrder
    institution?: SortOrder
    is_active?: SortOrder
    created_by?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type UserMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    username?: SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    role?: SortOrder
    institution?: SortOrder
    is_active?: SortOrder
    created_by?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type UuidWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type EnumRoleWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.Role | EnumRoleFieldRefInput<$PrismaModel>
    in?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumRoleWithAggregatesFilter<$PrismaModel> | $Enums.Role
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRoleFilter<$PrismaModel>
    _max?: NestedEnumRoleFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type UuidNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type EnumDocTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.DocType | EnumDocTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDocTypeFilter<$PrismaModel> | $Enums.DocType
  }

  export type EnumDocStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.DocStatus | EnumDocStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocStatusFilter<$PrismaModel> | $Enums.DocStatus
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type AthleteScalarRelationFilter = {
    is?: AthleteWhereInput
    isNot?: AthleteWhereInput
  }

  export type AthleteDocumentCountOrderByAggregateInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    doc_type?: SortOrder
    file_path?: SortOrder
    file_name?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    uploaded_at?: SortOrder
  }

  export type AthleteDocumentMaxOrderByAggregateInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    doc_type?: SortOrder
    file_path?: SortOrder
    file_name?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    uploaded_at?: SortOrder
  }

  export type AthleteDocumentMinOrderByAggregateInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    doc_type?: SortOrder
    file_path?: SortOrder
    file_name?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    uploaded_at?: SortOrder
  }

  export type EnumDocTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DocType | EnumDocTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDocTypeWithAggregatesFilter<$PrismaModel> | $Enums.DocType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDocTypeFilter<$PrismaModel>
    _max?: NestedEnumDocTypeFilter<$PrismaModel>
  }

  export type EnumDocStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DocStatus | EnumDocStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocStatusWithAggregatesFilter<$PrismaModel> | $Enums.DocStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDocStatusFilter<$PrismaModel>
    _max?: NestedEnumDocStatusFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type EnumGenderFilter<$PrismaModel = never> = {
    equals?: $Enums.Gender | EnumGenderFieldRefInput<$PrismaModel>
    in?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    notIn?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    not?: NestedEnumGenderFilter<$PrismaModel> | $Enums.Gender
  }

  export type DecimalFilter<$PrismaModel = never> = {
    equals?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    in?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    notIn?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    lt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    lte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    not?: NestedDecimalFilter<$PrismaModel> | Decimal | DecimalJsLike | number | string
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type SwimmingCategoryCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    stroke?: SortOrder
    distance_meters?: SortOrder
    gender?: SortOrder
    registration_fee?: SortOrder
    max_participants?: SortOrder
    result_visible?: SortOrder
    created_at?: SortOrder
  }

  export type SwimmingCategoryAvgOrderByAggregateInput = {
    distance_meters?: SortOrder
    registration_fee?: SortOrder
    max_participants?: SortOrder
  }

  export type SwimmingCategoryMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    stroke?: SortOrder
    distance_meters?: SortOrder
    gender?: SortOrder
    registration_fee?: SortOrder
    max_participants?: SortOrder
    result_visible?: SortOrder
    created_at?: SortOrder
  }

  export type SwimmingCategoryMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    stroke?: SortOrder
    distance_meters?: SortOrder
    gender?: SortOrder
    registration_fee?: SortOrder
    max_participants?: SortOrder
    result_visible?: SortOrder
    created_at?: SortOrder
  }

  export type SwimmingCategorySumOrderByAggregateInput = {
    distance_meters?: SortOrder
    registration_fee?: SortOrder
    max_participants?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type EnumGenderWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.Gender | EnumGenderFieldRefInput<$PrismaModel>
    in?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    notIn?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    not?: NestedEnumGenderWithAggregatesFilter<$PrismaModel> | $Enums.Gender
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumGenderFilter<$PrismaModel>
    _max?: NestedEnumGenderFilter<$PrismaModel>
  }

  export type DecimalWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    in?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    notIn?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    lt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    lte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    not?: NestedDecimalWithAggregatesFilter<$PrismaModel> | Decimal | DecimalJsLike | number | string
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedDecimalFilter<$PrismaModel>
    _sum?: NestedDecimalFilter<$PrismaModel>
    _min?: NestedDecimalFilter<$PrismaModel>
    _max?: NestedDecimalFilter<$PrismaModel>
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type EnumAthleteStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.AthleteStatus | EnumAthleteStatusFieldRefInput<$PrismaModel>
    in?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumAthleteStatusFilter<$PrismaModel> | $Enums.AthleteStatus
  }

  export type UserScalarRelationFilter = {
    is?: UserWhereInput
    isNot?: UserWhereInput
  }

  export type AthleteCountOrderByAggregateInput = {
    id?: SortOrder
    manager_id?: SortOrder
    full_name?: SortOrder
    gender?: SortOrder
    age?: SortOrder
    student_id?: SortOrder
    institution?: SortOrder
    institution_address?: SortOrder
    city?: SortOrder
    province?: SortOrder
    postal_code?: SortOrder
    institution_type?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    created_at?: SortOrder
  }

  export type AthleteAvgOrderByAggregateInput = {
    age?: SortOrder
  }

  export type AthleteMaxOrderByAggregateInput = {
    id?: SortOrder
    manager_id?: SortOrder
    full_name?: SortOrder
    gender?: SortOrder
    age?: SortOrder
    student_id?: SortOrder
    institution?: SortOrder
    institution_address?: SortOrder
    city?: SortOrder
    province?: SortOrder
    postal_code?: SortOrder
    institution_type?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    created_at?: SortOrder
  }

  export type AthleteMinOrderByAggregateInput = {
    id?: SortOrder
    manager_id?: SortOrder
    full_name?: SortOrder
    gender?: SortOrder
    age?: SortOrder
    student_id?: SortOrder
    institution?: SortOrder
    institution_address?: SortOrder
    city?: SortOrder
    province?: SortOrder
    postal_code?: SortOrder
    institution_type?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    created_at?: SortOrder
  }

  export type AthleteSumOrderByAggregateInput = {
    age?: SortOrder
  }

  export type EnumAthleteStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.AthleteStatus | EnumAthleteStatusFieldRefInput<$PrismaModel>
    in?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumAthleteStatusWithAggregatesFilter<$PrismaModel> | $Enums.AthleteStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumAthleteStatusFilter<$PrismaModel>
    _max?: NestedEnumAthleteStatusFilter<$PrismaModel>
  }

  export type EnumRegistrationStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.RegistrationStatus | EnumRegistrationStatusFieldRefInput<$PrismaModel>
    in?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumRegistrationStatusFilter<$PrismaModel> | $Enums.RegistrationStatus
  }

  export type SwimmingCategoryScalarRelationFilter = {
    is?: SwimmingCategoryWhereInput
    isNot?: SwimmingCategoryWhereInput
  }

  export type PaymentNullableScalarRelationFilter = {
    is?: PaymentWhereInput | null
    isNot?: PaymentWhereInput | null
  }

  export type RegistrationCountOrderByAggregateInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    category_id?: SortOrder
    manager_id?: SortOrder
    bib_number?: SortOrder
    status?: SortOrder
    fee_amount?: SortOrder
    registered_at?: SortOrder
    seed_time?: SortOrder
  }

  export type RegistrationAvgOrderByAggregateInput = {
    fee_amount?: SortOrder
  }

  export type RegistrationMaxOrderByAggregateInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    category_id?: SortOrder
    manager_id?: SortOrder
    bib_number?: SortOrder
    status?: SortOrder
    fee_amount?: SortOrder
    registered_at?: SortOrder
    seed_time?: SortOrder
  }

  export type RegistrationMinOrderByAggregateInput = {
    id?: SortOrder
    athlete_id?: SortOrder
    category_id?: SortOrder
    manager_id?: SortOrder
    bib_number?: SortOrder
    status?: SortOrder
    fee_amount?: SortOrder
    registered_at?: SortOrder
    seed_time?: SortOrder
  }

  export type RegistrationSumOrderByAggregateInput = {
    fee_amount?: SortOrder
  }

  export type EnumRegistrationStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.RegistrationStatus | EnumRegistrationStatusFieldRefInput<$PrismaModel>
    in?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumRegistrationStatusWithAggregatesFilter<$PrismaModel> | $Enums.RegistrationStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRegistrationStatusFilter<$PrismaModel>
    _max?: NestedEnumRegistrationStatusFilter<$PrismaModel>
  }

  export type EnumPaymentStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.PaymentStatus | EnumPaymentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumPaymentStatusFilter<$PrismaModel> | $Enums.PaymentStatus
  }

  export type RegistrationScalarRelationFilter = {
    is?: RegistrationWhereInput
    isNot?: RegistrationWhereInput
  }

  export type PaymentCountOrderByAggregateInput = {
    id?: SortOrder
    registration_id?: SortOrder
    manager_id?: SortOrder
    amount?: SortOrder
    screenshot_path?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    submitted_at?: SortOrder
  }

  export type PaymentAvgOrderByAggregateInput = {
    amount?: SortOrder
  }

  export type PaymentMaxOrderByAggregateInput = {
    id?: SortOrder
    registration_id?: SortOrder
    manager_id?: SortOrder
    amount?: SortOrder
    screenshot_path?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    submitted_at?: SortOrder
  }

  export type PaymentMinOrderByAggregateInput = {
    id?: SortOrder
    registration_id?: SortOrder
    manager_id?: SortOrder
    amount?: SortOrder
    screenshot_path?: SortOrder
    status?: SortOrder
    rejection_reason?: SortOrder
    verified_by?: SortOrder
    verified_at?: SortOrder
    submitted_at?: SortOrder
  }

  export type PaymentSumOrderByAggregateInput = {
    amount?: SortOrder
  }

  export type EnumPaymentStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PaymentStatus | EnumPaymentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumPaymentStatusWithAggregatesFilter<$PrismaModel> | $Enums.PaymentStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumPaymentStatusFilter<$PrismaModel>
    _max?: NestedEnumPaymentStatusFilter<$PrismaModel>
  }

  export type EnumHeatStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.HeatStatus | EnumHeatStatusFieldRefInput<$PrismaModel>
    in?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumHeatStatusFilter<$PrismaModel> | $Enums.HeatStatus
  }

  export type RaceHeatCountOrderByAggregateInput = {
    id?: SortOrder
    category_id?: SortOrder
    heat_number?: SortOrder
    assigned_referee_id?: SortOrder
    status?: SortOrder
    scheduled_at?: SortOrder
    started_at?: SortOrder
    finished_at?: SortOrder
  }

  export type RaceHeatAvgOrderByAggregateInput = {
    heat_number?: SortOrder
  }

  export type RaceHeatMaxOrderByAggregateInput = {
    id?: SortOrder
    category_id?: SortOrder
    heat_number?: SortOrder
    assigned_referee_id?: SortOrder
    status?: SortOrder
    scheduled_at?: SortOrder
    started_at?: SortOrder
    finished_at?: SortOrder
  }

  export type RaceHeatMinOrderByAggregateInput = {
    id?: SortOrder
    category_id?: SortOrder
    heat_number?: SortOrder
    assigned_referee_id?: SortOrder
    status?: SortOrder
    scheduled_at?: SortOrder
    started_at?: SortOrder
    finished_at?: SortOrder
  }

  export type RaceHeatSumOrderByAggregateInput = {
    heat_number?: SortOrder
  }

  export type EnumHeatStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.HeatStatus | EnumHeatStatusFieldRefInput<$PrismaModel>
    in?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumHeatStatusWithAggregatesFilter<$PrismaModel> | $Enums.HeatStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumHeatStatusFilter<$PrismaModel>
    _max?: NestedEnumHeatStatusFilter<$PrismaModel>
  }

  export type RaceHeatScalarRelationFilter = {
    is?: RaceHeatWhereInput
    isNot?: RaceHeatWhereInput
  }

  export type RaceResultCountOrderByAggregateInput = {
    id?: SortOrder
    heat_id?: SortOrder
    registration_id?: SortOrder
    lane_number?: SortOrder
    finish_position?: SortOrder
    finish_time?: SortOrder
    is_disqualified?: SortOrder
    disqualification_reason?: SortOrder
    recorded_by?: SortOrder
    recorded_at?: SortOrder
  }

  export type RaceResultAvgOrderByAggregateInput = {
    lane_number?: SortOrder
    finish_position?: SortOrder
  }

  export type RaceResultMaxOrderByAggregateInput = {
    id?: SortOrder
    heat_id?: SortOrder
    registration_id?: SortOrder
    lane_number?: SortOrder
    finish_position?: SortOrder
    finish_time?: SortOrder
    is_disqualified?: SortOrder
    disqualification_reason?: SortOrder
    recorded_by?: SortOrder
    recorded_at?: SortOrder
  }

  export type RaceResultMinOrderByAggregateInput = {
    id?: SortOrder
    heat_id?: SortOrder
    registration_id?: SortOrder
    lane_number?: SortOrder
    finish_position?: SortOrder
    finish_time?: SortOrder
    is_disqualified?: SortOrder
    disqualification_reason?: SortOrder
    recorded_by?: SortOrder
    recorded_at?: SortOrder
  }

  export type RaceResultSumOrderByAggregateInput = {
    lane_number?: SortOrder
    finish_position?: SortOrder
  }

  export type EnumNotifTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.NotifType | EnumNotifTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumNotifTypeFilter<$PrismaModel> | $Enums.NotifType
  }

  export type NotificationCountOrderByAggregateInput = {
    id?: SortOrder
    recipient_id?: SortOrder
    sender_id?: SortOrder
    title?: SortOrder
    message?: SortOrder
    type?: SortOrder
    related_entity_id?: SortOrder
    is_read?: SortOrder
    sent_at?: SortOrder
  }

  export type NotificationMaxOrderByAggregateInput = {
    id?: SortOrder
    recipient_id?: SortOrder
    sender_id?: SortOrder
    title?: SortOrder
    message?: SortOrder
    type?: SortOrder
    related_entity_id?: SortOrder
    is_read?: SortOrder
    sent_at?: SortOrder
  }

  export type NotificationMinOrderByAggregateInput = {
    id?: SortOrder
    recipient_id?: SortOrder
    sender_id?: SortOrder
    title?: SortOrder
    message?: SortOrder
    type?: SortOrder
    related_entity_id?: SortOrder
    is_read?: SortOrder
    sent_at?: SortOrder
  }

  export type EnumNotifTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.NotifType | EnumNotifTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumNotifTypeWithAggregatesFilter<$PrismaModel> | $Enums.NotifType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumNotifTypeFilter<$PrismaModel>
    _max?: NestedEnumNotifTypeFilter<$PrismaModel>
  }

  export type EnumBookTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.BookType | EnumBookTypeFieldRefInput<$PrismaModel>
    in?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumBookTypeFilter<$PrismaModel> | $Enums.BookType
  }

  export type EventBookCountOrderByAggregateInput = {
    id?: SortOrder
    type?: SortOrder
    category_id?: SortOrder
    is_visible_to_manager?: SortOrder
    is_curated?: SortOrder
    exported_pdf_path?: SortOrder
    curated_by?: SortOrder
    curated_at?: SortOrder
    updated_at?: SortOrder
  }

  export type EventBookMaxOrderByAggregateInput = {
    id?: SortOrder
    type?: SortOrder
    category_id?: SortOrder
    is_visible_to_manager?: SortOrder
    is_curated?: SortOrder
    exported_pdf_path?: SortOrder
    curated_by?: SortOrder
    curated_at?: SortOrder
    updated_at?: SortOrder
  }

  export type EventBookMinOrderByAggregateInput = {
    id?: SortOrder
    type?: SortOrder
    category_id?: SortOrder
    is_visible_to_manager?: SortOrder
    is_curated?: SortOrder
    exported_pdf_path?: SortOrder
    curated_by?: SortOrder
    curated_at?: SortOrder
    updated_at?: SortOrder
  }

  export type EnumBookTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.BookType | EnumBookTypeFieldRefInput<$PrismaModel>
    in?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumBookTypeWithAggregatesFilter<$PrismaModel> | $Enums.BookType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumBookTypeFilter<$PrismaModel>
    _max?: NestedEnumBookTypeFilter<$PrismaModel>
  }

  export type UserCreateNestedOneWithoutCreated_usersInput = {
    create?: XOR<UserCreateWithoutCreated_usersInput, UserUncheckedCreateWithoutCreated_usersInput>
    connectOrCreate?: UserCreateOrConnectWithoutCreated_usersInput
    connect?: UserWhereUniqueInput
  }

  export type UserCreateNestedManyWithoutCreatorInput = {
    create?: XOR<UserCreateWithoutCreatorInput, UserUncheckedCreateWithoutCreatorInput> | UserCreateWithoutCreatorInput[] | UserUncheckedCreateWithoutCreatorInput[]
    connectOrCreate?: UserCreateOrConnectWithoutCreatorInput | UserCreateOrConnectWithoutCreatorInput[]
    createMany?: UserCreateManyCreatorInputEnvelope
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
  }

  export type AthleteCreateNestedManyWithoutManagerInput = {
    create?: XOR<AthleteCreateWithoutManagerInput, AthleteUncheckedCreateWithoutManagerInput> | AthleteCreateWithoutManagerInput[] | AthleteUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutManagerInput | AthleteCreateOrConnectWithoutManagerInput[]
    createMany?: AthleteCreateManyManagerInputEnvelope
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
  }

  export type RegistrationCreateNestedManyWithoutManagerInput = {
    create?: XOR<RegistrationCreateWithoutManagerInput, RegistrationUncheckedCreateWithoutManagerInput> | RegistrationCreateWithoutManagerInput[] | RegistrationUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutManagerInput | RegistrationCreateOrConnectWithoutManagerInput[]
    createMany?: RegistrationCreateManyManagerInputEnvelope
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
  }

  export type PaymentCreateNestedManyWithoutManagerInput = {
    create?: XOR<PaymentCreateWithoutManagerInput, PaymentUncheckedCreateWithoutManagerInput> | PaymentCreateWithoutManagerInput[] | PaymentUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutManagerInput | PaymentCreateOrConnectWithoutManagerInput[]
    createMany?: PaymentCreateManyManagerInputEnvelope
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
  }

  export type RaceHeatCreateNestedManyWithoutAssigned_refereeInput = {
    create?: XOR<RaceHeatCreateWithoutAssigned_refereeInput, RaceHeatUncheckedCreateWithoutAssigned_refereeInput> | RaceHeatCreateWithoutAssigned_refereeInput[] | RaceHeatUncheckedCreateWithoutAssigned_refereeInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutAssigned_refereeInput | RaceHeatCreateOrConnectWithoutAssigned_refereeInput[]
    createMany?: RaceHeatCreateManyAssigned_refereeInputEnvelope
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
  }

  export type RaceResultCreateNestedManyWithoutRecorderInput = {
    create?: XOR<RaceResultCreateWithoutRecorderInput, RaceResultUncheckedCreateWithoutRecorderInput> | RaceResultCreateWithoutRecorderInput[] | RaceResultUncheckedCreateWithoutRecorderInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRecorderInput | RaceResultCreateOrConnectWithoutRecorderInput[]
    createMany?: RaceResultCreateManyRecorderInputEnvelope
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
  }

  export type NotificationCreateNestedManyWithoutRecipientInput = {
    create?: XOR<NotificationCreateWithoutRecipientInput, NotificationUncheckedCreateWithoutRecipientInput> | NotificationCreateWithoutRecipientInput[] | NotificationUncheckedCreateWithoutRecipientInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutRecipientInput | NotificationCreateOrConnectWithoutRecipientInput[]
    createMany?: NotificationCreateManyRecipientInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type NotificationCreateNestedManyWithoutSenderInput = {
    create?: XOR<NotificationCreateWithoutSenderInput, NotificationUncheckedCreateWithoutSenderInput> | NotificationCreateWithoutSenderInput[] | NotificationUncheckedCreateWithoutSenderInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutSenderInput | NotificationCreateOrConnectWithoutSenderInput[]
    createMany?: NotificationCreateManySenderInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type AthleteCreateNestedManyWithoutVerifierInput = {
    create?: XOR<AthleteCreateWithoutVerifierInput, AthleteUncheckedCreateWithoutVerifierInput> | AthleteCreateWithoutVerifierInput[] | AthleteUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutVerifierInput | AthleteCreateOrConnectWithoutVerifierInput[]
    createMany?: AthleteCreateManyVerifierInputEnvelope
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
  }

  export type AthleteDocumentCreateNestedManyWithoutVerifierInput = {
    create?: XOR<AthleteDocumentCreateWithoutVerifierInput, AthleteDocumentUncheckedCreateWithoutVerifierInput> | AthleteDocumentCreateWithoutVerifierInput[] | AthleteDocumentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutVerifierInput | AthleteDocumentCreateOrConnectWithoutVerifierInput[]
    createMany?: AthleteDocumentCreateManyVerifierInputEnvelope
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
  }

  export type PaymentCreateNestedManyWithoutVerifierInput = {
    create?: XOR<PaymentCreateWithoutVerifierInput, PaymentUncheckedCreateWithoutVerifierInput> | PaymentCreateWithoutVerifierInput[] | PaymentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutVerifierInput | PaymentCreateOrConnectWithoutVerifierInput[]
    createMany?: PaymentCreateManyVerifierInputEnvelope
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
  }

  export type EventBookCreateNestedManyWithoutCuratorInput = {
    create?: XOR<EventBookCreateWithoutCuratorInput, EventBookUncheckedCreateWithoutCuratorInput> | EventBookCreateWithoutCuratorInput[] | EventBookUncheckedCreateWithoutCuratorInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCuratorInput | EventBookCreateOrConnectWithoutCuratorInput[]
    createMany?: EventBookCreateManyCuratorInputEnvelope
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
  }

  export type UserUncheckedCreateNestedManyWithoutCreatorInput = {
    create?: XOR<UserCreateWithoutCreatorInput, UserUncheckedCreateWithoutCreatorInput> | UserCreateWithoutCreatorInput[] | UserUncheckedCreateWithoutCreatorInput[]
    connectOrCreate?: UserCreateOrConnectWithoutCreatorInput | UserCreateOrConnectWithoutCreatorInput[]
    createMany?: UserCreateManyCreatorInputEnvelope
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
  }

  export type AthleteUncheckedCreateNestedManyWithoutManagerInput = {
    create?: XOR<AthleteCreateWithoutManagerInput, AthleteUncheckedCreateWithoutManagerInput> | AthleteCreateWithoutManagerInput[] | AthleteUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutManagerInput | AthleteCreateOrConnectWithoutManagerInput[]
    createMany?: AthleteCreateManyManagerInputEnvelope
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
  }

  export type RegistrationUncheckedCreateNestedManyWithoutManagerInput = {
    create?: XOR<RegistrationCreateWithoutManagerInput, RegistrationUncheckedCreateWithoutManagerInput> | RegistrationCreateWithoutManagerInput[] | RegistrationUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutManagerInput | RegistrationCreateOrConnectWithoutManagerInput[]
    createMany?: RegistrationCreateManyManagerInputEnvelope
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
  }

  export type PaymentUncheckedCreateNestedManyWithoutManagerInput = {
    create?: XOR<PaymentCreateWithoutManagerInput, PaymentUncheckedCreateWithoutManagerInput> | PaymentCreateWithoutManagerInput[] | PaymentUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutManagerInput | PaymentCreateOrConnectWithoutManagerInput[]
    createMany?: PaymentCreateManyManagerInputEnvelope
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
  }

  export type RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput = {
    create?: XOR<RaceHeatCreateWithoutAssigned_refereeInput, RaceHeatUncheckedCreateWithoutAssigned_refereeInput> | RaceHeatCreateWithoutAssigned_refereeInput[] | RaceHeatUncheckedCreateWithoutAssigned_refereeInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutAssigned_refereeInput | RaceHeatCreateOrConnectWithoutAssigned_refereeInput[]
    createMany?: RaceHeatCreateManyAssigned_refereeInputEnvelope
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
  }

  export type RaceResultUncheckedCreateNestedManyWithoutRecorderInput = {
    create?: XOR<RaceResultCreateWithoutRecorderInput, RaceResultUncheckedCreateWithoutRecorderInput> | RaceResultCreateWithoutRecorderInput[] | RaceResultUncheckedCreateWithoutRecorderInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRecorderInput | RaceResultCreateOrConnectWithoutRecorderInput[]
    createMany?: RaceResultCreateManyRecorderInputEnvelope
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
  }

  export type NotificationUncheckedCreateNestedManyWithoutRecipientInput = {
    create?: XOR<NotificationCreateWithoutRecipientInput, NotificationUncheckedCreateWithoutRecipientInput> | NotificationCreateWithoutRecipientInput[] | NotificationUncheckedCreateWithoutRecipientInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutRecipientInput | NotificationCreateOrConnectWithoutRecipientInput[]
    createMany?: NotificationCreateManyRecipientInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type NotificationUncheckedCreateNestedManyWithoutSenderInput = {
    create?: XOR<NotificationCreateWithoutSenderInput, NotificationUncheckedCreateWithoutSenderInput> | NotificationCreateWithoutSenderInput[] | NotificationUncheckedCreateWithoutSenderInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutSenderInput | NotificationCreateOrConnectWithoutSenderInput[]
    createMany?: NotificationCreateManySenderInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type AthleteUncheckedCreateNestedManyWithoutVerifierInput = {
    create?: XOR<AthleteCreateWithoutVerifierInput, AthleteUncheckedCreateWithoutVerifierInput> | AthleteCreateWithoutVerifierInput[] | AthleteUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutVerifierInput | AthleteCreateOrConnectWithoutVerifierInput[]
    createMany?: AthleteCreateManyVerifierInputEnvelope
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
  }

  export type AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput = {
    create?: XOR<AthleteDocumentCreateWithoutVerifierInput, AthleteDocumentUncheckedCreateWithoutVerifierInput> | AthleteDocumentCreateWithoutVerifierInput[] | AthleteDocumentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutVerifierInput | AthleteDocumentCreateOrConnectWithoutVerifierInput[]
    createMany?: AthleteDocumentCreateManyVerifierInputEnvelope
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
  }

  export type PaymentUncheckedCreateNestedManyWithoutVerifierInput = {
    create?: XOR<PaymentCreateWithoutVerifierInput, PaymentUncheckedCreateWithoutVerifierInput> | PaymentCreateWithoutVerifierInput[] | PaymentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutVerifierInput | PaymentCreateOrConnectWithoutVerifierInput[]
    createMany?: PaymentCreateManyVerifierInputEnvelope
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
  }

  export type EventBookUncheckedCreateNestedManyWithoutCuratorInput = {
    create?: XOR<EventBookCreateWithoutCuratorInput, EventBookUncheckedCreateWithoutCuratorInput> | EventBookCreateWithoutCuratorInput[] | EventBookUncheckedCreateWithoutCuratorInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCuratorInput | EventBookCreateOrConnectWithoutCuratorInput[]
    createMany?: EventBookCreateManyCuratorInputEnvelope
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type EnumRoleFieldUpdateOperationsInput = {
    set?: $Enums.Role
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type UserUpdateOneWithoutCreated_usersNestedInput = {
    create?: XOR<UserCreateWithoutCreated_usersInput, UserUncheckedCreateWithoutCreated_usersInput>
    connectOrCreate?: UserCreateOrConnectWithoutCreated_usersInput
    upsert?: UserUpsertWithoutCreated_usersInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutCreated_usersInput, UserUpdateWithoutCreated_usersInput>, UserUncheckedUpdateWithoutCreated_usersInput>
  }

  export type UserUpdateManyWithoutCreatorNestedInput = {
    create?: XOR<UserCreateWithoutCreatorInput, UserUncheckedCreateWithoutCreatorInput> | UserCreateWithoutCreatorInput[] | UserUncheckedCreateWithoutCreatorInput[]
    connectOrCreate?: UserCreateOrConnectWithoutCreatorInput | UserCreateOrConnectWithoutCreatorInput[]
    upsert?: UserUpsertWithWhereUniqueWithoutCreatorInput | UserUpsertWithWhereUniqueWithoutCreatorInput[]
    createMany?: UserCreateManyCreatorInputEnvelope
    set?: UserWhereUniqueInput | UserWhereUniqueInput[]
    disconnect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    delete?: UserWhereUniqueInput | UserWhereUniqueInput[]
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    update?: UserUpdateWithWhereUniqueWithoutCreatorInput | UserUpdateWithWhereUniqueWithoutCreatorInput[]
    updateMany?: UserUpdateManyWithWhereWithoutCreatorInput | UserUpdateManyWithWhereWithoutCreatorInput[]
    deleteMany?: UserScalarWhereInput | UserScalarWhereInput[]
  }

  export type AthleteUpdateManyWithoutManagerNestedInput = {
    create?: XOR<AthleteCreateWithoutManagerInput, AthleteUncheckedCreateWithoutManagerInput> | AthleteCreateWithoutManagerInput[] | AthleteUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutManagerInput | AthleteCreateOrConnectWithoutManagerInput[]
    upsert?: AthleteUpsertWithWhereUniqueWithoutManagerInput | AthleteUpsertWithWhereUniqueWithoutManagerInput[]
    createMany?: AthleteCreateManyManagerInputEnvelope
    set?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    disconnect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    delete?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    update?: AthleteUpdateWithWhereUniqueWithoutManagerInput | AthleteUpdateWithWhereUniqueWithoutManagerInput[]
    updateMany?: AthleteUpdateManyWithWhereWithoutManagerInput | AthleteUpdateManyWithWhereWithoutManagerInput[]
    deleteMany?: AthleteScalarWhereInput | AthleteScalarWhereInput[]
  }

  export type RegistrationUpdateManyWithoutManagerNestedInput = {
    create?: XOR<RegistrationCreateWithoutManagerInput, RegistrationUncheckedCreateWithoutManagerInput> | RegistrationCreateWithoutManagerInput[] | RegistrationUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutManagerInput | RegistrationCreateOrConnectWithoutManagerInput[]
    upsert?: RegistrationUpsertWithWhereUniqueWithoutManagerInput | RegistrationUpsertWithWhereUniqueWithoutManagerInput[]
    createMany?: RegistrationCreateManyManagerInputEnvelope
    set?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    disconnect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    delete?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    update?: RegistrationUpdateWithWhereUniqueWithoutManagerInput | RegistrationUpdateWithWhereUniqueWithoutManagerInput[]
    updateMany?: RegistrationUpdateManyWithWhereWithoutManagerInput | RegistrationUpdateManyWithWhereWithoutManagerInput[]
    deleteMany?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
  }

  export type PaymentUpdateManyWithoutManagerNestedInput = {
    create?: XOR<PaymentCreateWithoutManagerInput, PaymentUncheckedCreateWithoutManagerInput> | PaymentCreateWithoutManagerInput[] | PaymentUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutManagerInput | PaymentCreateOrConnectWithoutManagerInput[]
    upsert?: PaymentUpsertWithWhereUniqueWithoutManagerInput | PaymentUpsertWithWhereUniqueWithoutManagerInput[]
    createMany?: PaymentCreateManyManagerInputEnvelope
    set?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    disconnect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    delete?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    update?: PaymentUpdateWithWhereUniqueWithoutManagerInput | PaymentUpdateWithWhereUniqueWithoutManagerInput[]
    updateMany?: PaymentUpdateManyWithWhereWithoutManagerInput | PaymentUpdateManyWithWhereWithoutManagerInput[]
    deleteMany?: PaymentScalarWhereInput | PaymentScalarWhereInput[]
  }

  export type RaceHeatUpdateManyWithoutAssigned_refereeNestedInput = {
    create?: XOR<RaceHeatCreateWithoutAssigned_refereeInput, RaceHeatUncheckedCreateWithoutAssigned_refereeInput> | RaceHeatCreateWithoutAssigned_refereeInput[] | RaceHeatUncheckedCreateWithoutAssigned_refereeInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutAssigned_refereeInput | RaceHeatCreateOrConnectWithoutAssigned_refereeInput[]
    upsert?: RaceHeatUpsertWithWhereUniqueWithoutAssigned_refereeInput | RaceHeatUpsertWithWhereUniqueWithoutAssigned_refereeInput[]
    createMany?: RaceHeatCreateManyAssigned_refereeInputEnvelope
    set?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    disconnect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    delete?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    update?: RaceHeatUpdateWithWhereUniqueWithoutAssigned_refereeInput | RaceHeatUpdateWithWhereUniqueWithoutAssigned_refereeInput[]
    updateMany?: RaceHeatUpdateManyWithWhereWithoutAssigned_refereeInput | RaceHeatUpdateManyWithWhereWithoutAssigned_refereeInput[]
    deleteMany?: RaceHeatScalarWhereInput | RaceHeatScalarWhereInput[]
  }

  export type RaceResultUpdateManyWithoutRecorderNestedInput = {
    create?: XOR<RaceResultCreateWithoutRecorderInput, RaceResultUncheckedCreateWithoutRecorderInput> | RaceResultCreateWithoutRecorderInput[] | RaceResultUncheckedCreateWithoutRecorderInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRecorderInput | RaceResultCreateOrConnectWithoutRecorderInput[]
    upsert?: RaceResultUpsertWithWhereUniqueWithoutRecorderInput | RaceResultUpsertWithWhereUniqueWithoutRecorderInput[]
    createMany?: RaceResultCreateManyRecorderInputEnvelope
    set?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    disconnect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    delete?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    update?: RaceResultUpdateWithWhereUniqueWithoutRecorderInput | RaceResultUpdateWithWhereUniqueWithoutRecorderInput[]
    updateMany?: RaceResultUpdateManyWithWhereWithoutRecorderInput | RaceResultUpdateManyWithWhereWithoutRecorderInput[]
    deleteMany?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
  }

  export type NotificationUpdateManyWithoutRecipientNestedInput = {
    create?: XOR<NotificationCreateWithoutRecipientInput, NotificationUncheckedCreateWithoutRecipientInput> | NotificationCreateWithoutRecipientInput[] | NotificationUncheckedCreateWithoutRecipientInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutRecipientInput | NotificationCreateOrConnectWithoutRecipientInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutRecipientInput | NotificationUpsertWithWhereUniqueWithoutRecipientInput[]
    createMany?: NotificationCreateManyRecipientInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutRecipientInput | NotificationUpdateWithWhereUniqueWithoutRecipientInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutRecipientInput | NotificationUpdateManyWithWhereWithoutRecipientInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type NotificationUpdateManyWithoutSenderNestedInput = {
    create?: XOR<NotificationCreateWithoutSenderInput, NotificationUncheckedCreateWithoutSenderInput> | NotificationCreateWithoutSenderInput[] | NotificationUncheckedCreateWithoutSenderInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutSenderInput | NotificationCreateOrConnectWithoutSenderInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutSenderInput | NotificationUpsertWithWhereUniqueWithoutSenderInput[]
    createMany?: NotificationCreateManySenderInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutSenderInput | NotificationUpdateWithWhereUniqueWithoutSenderInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutSenderInput | NotificationUpdateManyWithWhereWithoutSenderInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type AthleteUpdateManyWithoutVerifierNestedInput = {
    create?: XOR<AthleteCreateWithoutVerifierInput, AthleteUncheckedCreateWithoutVerifierInput> | AthleteCreateWithoutVerifierInput[] | AthleteUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutVerifierInput | AthleteCreateOrConnectWithoutVerifierInput[]
    upsert?: AthleteUpsertWithWhereUniqueWithoutVerifierInput | AthleteUpsertWithWhereUniqueWithoutVerifierInput[]
    createMany?: AthleteCreateManyVerifierInputEnvelope
    set?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    disconnect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    delete?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    update?: AthleteUpdateWithWhereUniqueWithoutVerifierInput | AthleteUpdateWithWhereUniqueWithoutVerifierInput[]
    updateMany?: AthleteUpdateManyWithWhereWithoutVerifierInput | AthleteUpdateManyWithWhereWithoutVerifierInput[]
    deleteMany?: AthleteScalarWhereInput | AthleteScalarWhereInput[]
  }

  export type AthleteDocumentUpdateManyWithoutVerifierNestedInput = {
    create?: XOR<AthleteDocumentCreateWithoutVerifierInput, AthleteDocumentUncheckedCreateWithoutVerifierInput> | AthleteDocumentCreateWithoutVerifierInput[] | AthleteDocumentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutVerifierInput | AthleteDocumentCreateOrConnectWithoutVerifierInput[]
    upsert?: AthleteDocumentUpsertWithWhereUniqueWithoutVerifierInput | AthleteDocumentUpsertWithWhereUniqueWithoutVerifierInput[]
    createMany?: AthleteDocumentCreateManyVerifierInputEnvelope
    set?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    disconnect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    delete?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    update?: AthleteDocumentUpdateWithWhereUniqueWithoutVerifierInput | AthleteDocumentUpdateWithWhereUniqueWithoutVerifierInput[]
    updateMany?: AthleteDocumentUpdateManyWithWhereWithoutVerifierInput | AthleteDocumentUpdateManyWithWhereWithoutVerifierInput[]
    deleteMany?: AthleteDocumentScalarWhereInput | AthleteDocumentScalarWhereInput[]
  }

  export type PaymentUpdateManyWithoutVerifierNestedInput = {
    create?: XOR<PaymentCreateWithoutVerifierInput, PaymentUncheckedCreateWithoutVerifierInput> | PaymentCreateWithoutVerifierInput[] | PaymentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutVerifierInput | PaymentCreateOrConnectWithoutVerifierInput[]
    upsert?: PaymentUpsertWithWhereUniqueWithoutVerifierInput | PaymentUpsertWithWhereUniqueWithoutVerifierInput[]
    createMany?: PaymentCreateManyVerifierInputEnvelope
    set?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    disconnect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    delete?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    update?: PaymentUpdateWithWhereUniqueWithoutVerifierInput | PaymentUpdateWithWhereUniqueWithoutVerifierInput[]
    updateMany?: PaymentUpdateManyWithWhereWithoutVerifierInput | PaymentUpdateManyWithWhereWithoutVerifierInput[]
    deleteMany?: PaymentScalarWhereInput | PaymentScalarWhereInput[]
  }

  export type EventBookUpdateManyWithoutCuratorNestedInput = {
    create?: XOR<EventBookCreateWithoutCuratorInput, EventBookUncheckedCreateWithoutCuratorInput> | EventBookCreateWithoutCuratorInput[] | EventBookUncheckedCreateWithoutCuratorInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCuratorInput | EventBookCreateOrConnectWithoutCuratorInput[]
    upsert?: EventBookUpsertWithWhereUniqueWithoutCuratorInput | EventBookUpsertWithWhereUniqueWithoutCuratorInput[]
    createMany?: EventBookCreateManyCuratorInputEnvelope
    set?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    disconnect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    delete?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    update?: EventBookUpdateWithWhereUniqueWithoutCuratorInput | EventBookUpdateWithWhereUniqueWithoutCuratorInput[]
    updateMany?: EventBookUpdateManyWithWhereWithoutCuratorInput | EventBookUpdateManyWithWhereWithoutCuratorInput[]
    deleteMany?: EventBookScalarWhereInput | EventBookScalarWhereInput[]
  }

  export type UserUncheckedUpdateManyWithoutCreatorNestedInput = {
    create?: XOR<UserCreateWithoutCreatorInput, UserUncheckedCreateWithoutCreatorInput> | UserCreateWithoutCreatorInput[] | UserUncheckedCreateWithoutCreatorInput[]
    connectOrCreate?: UserCreateOrConnectWithoutCreatorInput | UserCreateOrConnectWithoutCreatorInput[]
    upsert?: UserUpsertWithWhereUniqueWithoutCreatorInput | UserUpsertWithWhereUniqueWithoutCreatorInput[]
    createMany?: UserCreateManyCreatorInputEnvelope
    set?: UserWhereUniqueInput | UserWhereUniqueInput[]
    disconnect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    delete?: UserWhereUniqueInput | UserWhereUniqueInput[]
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    update?: UserUpdateWithWhereUniqueWithoutCreatorInput | UserUpdateWithWhereUniqueWithoutCreatorInput[]
    updateMany?: UserUpdateManyWithWhereWithoutCreatorInput | UserUpdateManyWithWhereWithoutCreatorInput[]
    deleteMany?: UserScalarWhereInput | UserScalarWhereInput[]
  }

  export type AthleteUncheckedUpdateManyWithoutManagerNestedInput = {
    create?: XOR<AthleteCreateWithoutManagerInput, AthleteUncheckedCreateWithoutManagerInput> | AthleteCreateWithoutManagerInput[] | AthleteUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutManagerInput | AthleteCreateOrConnectWithoutManagerInput[]
    upsert?: AthleteUpsertWithWhereUniqueWithoutManagerInput | AthleteUpsertWithWhereUniqueWithoutManagerInput[]
    createMany?: AthleteCreateManyManagerInputEnvelope
    set?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    disconnect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    delete?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    update?: AthleteUpdateWithWhereUniqueWithoutManagerInput | AthleteUpdateWithWhereUniqueWithoutManagerInput[]
    updateMany?: AthleteUpdateManyWithWhereWithoutManagerInput | AthleteUpdateManyWithWhereWithoutManagerInput[]
    deleteMany?: AthleteScalarWhereInput | AthleteScalarWhereInput[]
  }

  export type RegistrationUncheckedUpdateManyWithoutManagerNestedInput = {
    create?: XOR<RegistrationCreateWithoutManagerInput, RegistrationUncheckedCreateWithoutManagerInput> | RegistrationCreateWithoutManagerInput[] | RegistrationUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutManagerInput | RegistrationCreateOrConnectWithoutManagerInput[]
    upsert?: RegistrationUpsertWithWhereUniqueWithoutManagerInput | RegistrationUpsertWithWhereUniqueWithoutManagerInput[]
    createMany?: RegistrationCreateManyManagerInputEnvelope
    set?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    disconnect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    delete?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    update?: RegistrationUpdateWithWhereUniqueWithoutManagerInput | RegistrationUpdateWithWhereUniqueWithoutManagerInput[]
    updateMany?: RegistrationUpdateManyWithWhereWithoutManagerInput | RegistrationUpdateManyWithWhereWithoutManagerInput[]
    deleteMany?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
  }

  export type PaymentUncheckedUpdateManyWithoutManagerNestedInput = {
    create?: XOR<PaymentCreateWithoutManagerInput, PaymentUncheckedCreateWithoutManagerInput> | PaymentCreateWithoutManagerInput[] | PaymentUncheckedCreateWithoutManagerInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutManagerInput | PaymentCreateOrConnectWithoutManagerInput[]
    upsert?: PaymentUpsertWithWhereUniqueWithoutManagerInput | PaymentUpsertWithWhereUniqueWithoutManagerInput[]
    createMany?: PaymentCreateManyManagerInputEnvelope
    set?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    disconnect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    delete?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    update?: PaymentUpdateWithWhereUniqueWithoutManagerInput | PaymentUpdateWithWhereUniqueWithoutManagerInput[]
    updateMany?: PaymentUpdateManyWithWhereWithoutManagerInput | PaymentUpdateManyWithWhereWithoutManagerInput[]
    deleteMany?: PaymentScalarWhereInput | PaymentScalarWhereInput[]
  }

  export type RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput = {
    create?: XOR<RaceHeatCreateWithoutAssigned_refereeInput, RaceHeatUncheckedCreateWithoutAssigned_refereeInput> | RaceHeatCreateWithoutAssigned_refereeInput[] | RaceHeatUncheckedCreateWithoutAssigned_refereeInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutAssigned_refereeInput | RaceHeatCreateOrConnectWithoutAssigned_refereeInput[]
    upsert?: RaceHeatUpsertWithWhereUniqueWithoutAssigned_refereeInput | RaceHeatUpsertWithWhereUniqueWithoutAssigned_refereeInput[]
    createMany?: RaceHeatCreateManyAssigned_refereeInputEnvelope
    set?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    disconnect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    delete?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    update?: RaceHeatUpdateWithWhereUniqueWithoutAssigned_refereeInput | RaceHeatUpdateWithWhereUniqueWithoutAssigned_refereeInput[]
    updateMany?: RaceHeatUpdateManyWithWhereWithoutAssigned_refereeInput | RaceHeatUpdateManyWithWhereWithoutAssigned_refereeInput[]
    deleteMany?: RaceHeatScalarWhereInput | RaceHeatScalarWhereInput[]
  }

  export type RaceResultUncheckedUpdateManyWithoutRecorderNestedInput = {
    create?: XOR<RaceResultCreateWithoutRecorderInput, RaceResultUncheckedCreateWithoutRecorderInput> | RaceResultCreateWithoutRecorderInput[] | RaceResultUncheckedCreateWithoutRecorderInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRecorderInput | RaceResultCreateOrConnectWithoutRecorderInput[]
    upsert?: RaceResultUpsertWithWhereUniqueWithoutRecorderInput | RaceResultUpsertWithWhereUniqueWithoutRecorderInput[]
    createMany?: RaceResultCreateManyRecorderInputEnvelope
    set?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    disconnect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    delete?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    update?: RaceResultUpdateWithWhereUniqueWithoutRecorderInput | RaceResultUpdateWithWhereUniqueWithoutRecorderInput[]
    updateMany?: RaceResultUpdateManyWithWhereWithoutRecorderInput | RaceResultUpdateManyWithWhereWithoutRecorderInput[]
    deleteMany?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
  }

  export type NotificationUncheckedUpdateManyWithoutRecipientNestedInput = {
    create?: XOR<NotificationCreateWithoutRecipientInput, NotificationUncheckedCreateWithoutRecipientInput> | NotificationCreateWithoutRecipientInput[] | NotificationUncheckedCreateWithoutRecipientInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutRecipientInput | NotificationCreateOrConnectWithoutRecipientInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutRecipientInput | NotificationUpsertWithWhereUniqueWithoutRecipientInput[]
    createMany?: NotificationCreateManyRecipientInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutRecipientInput | NotificationUpdateWithWhereUniqueWithoutRecipientInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutRecipientInput | NotificationUpdateManyWithWhereWithoutRecipientInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type NotificationUncheckedUpdateManyWithoutSenderNestedInput = {
    create?: XOR<NotificationCreateWithoutSenderInput, NotificationUncheckedCreateWithoutSenderInput> | NotificationCreateWithoutSenderInput[] | NotificationUncheckedCreateWithoutSenderInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutSenderInput | NotificationCreateOrConnectWithoutSenderInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutSenderInput | NotificationUpsertWithWhereUniqueWithoutSenderInput[]
    createMany?: NotificationCreateManySenderInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutSenderInput | NotificationUpdateWithWhereUniqueWithoutSenderInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutSenderInput | NotificationUpdateManyWithWhereWithoutSenderInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type AthleteUncheckedUpdateManyWithoutVerifierNestedInput = {
    create?: XOR<AthleteCreateWithoutVerifierInput, AthleteUncheckedCreateWithoutVerifierInput> | AthleteCreateWithoutVerifierInput[] | AthleteUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteCreateOrConnectWithoutVerifierInput | AthleteCreateOrConnectWithoutVerifierInput[]
    upsert?: AthleteUpsertWithWhereUniqueWithoutVerifierInput | AthleteUpsertWithWhereUniqueWithoutVerifierInput[]
    createMany?: AthleteCreateManyVerifierInputEnvelope
    set?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    disconnect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    delete?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    connect?: AthleteWhereUniqueInput | AthleteWhereUniqueInput[]
    update?: AthleteUpdateWithWhereUniqueWithoutVerifierInput | AthleteUpdateWithWhereUniqueWithoutVerifierInput[]
    updateMany?: AthleteUpdateManyWithWhereWithoutVerifierInput | AthleteUpdateManyWithWhereWithoutVerifierInput[]
    deleteMany?: AthleteScalarWhereInput | AthleteScalarWhereInput[]
  }

  export type AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput = {
    create?: XOR<AthleteDocumentCreateWithoutVerifierInput, AthleteDocumentUncheckedCreateWithoutVerifierInput> | AthleteDocumentCreateWithoutVerifierInput[] | AthleteDocumentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutVerifierInput | AthleteDocumentCreateOrConnectWithoutVerifierInput[]
    upsert?: AthleteDocumentUpsertWithWhereUniqueWithoutVerifierInput | AthleteDocumentUpsertWithWhereUniqueWithoutVerifierInput[]
    createMany?: AthleteDocumentCreateManyVerifierInputEnvelope
    set?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    disconnect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    delete?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    update?: AthleteDocumentUpdateWithWhereUniqueWithoutVerifierInput | AthleteDocumentUpdateWithWhereUniqueWithoutVerifierInput[]
    updateMany?: AthleteDocumentUpdateManyWithWhereWithoutVerifierInput | AthleteDocumentUpdateManyWithWhereWithoutVerifierInput[]
    deleteMany?: AthleteDocumentScalarWhereInput | AthleteDocumentScalarWhereInput[]
  }

  export type PaymentUncheckedUpdateManyWithoutVerifierNestedInput = {
    create?: XOR<PaymentCreateWithoutVerifierInput, PaymentUncheckedCreateWithoutVerifierInput> | PaymentCreateWithoutVerifierInput[] | PaymentUncheckedCreateWithoutVerifierInput[]
    connectOrCreate?: PaymentCreateOrConnectWithoutVerifierInput | PaymentCreateOrConnectWithoutVerifierInput[]
    upsert?: PaymentUpsertWithWhereUniqueWithoutVerifierInput | PaymentUpsertWithWhereUniqueWithoutVerifierInput[]
    createMany?: PaymentCreateManyVerifierInputEnvelope
    set?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    disconnect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    delete?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    connect?: PaymentWhereUniqueInput | PaymentWhereUniqueInput[]
    update?: PaymentUpdateWithWhereUniqueWithoutVerifierInput | PaymentUpdateWithWhereUniqueWithoutVerifierInput[]
    updateMany?: PaymentUpdateManyWithWhereWithoutVerifierInput | PaymentUpdateManyWithWhereWithoutVerifierInput[]
    deleteMany?: PaymentScalarWhereInput | PaymentScalarWhereInput[]
  }

  export type EventBookUncheckedUpdateManyWithoutCuratorNestedInput = {
    create?: XOR<EventBookCreateWithoutCuratorInput, EventBookUncheckedCreateWithoutCuratorInput> | EventBookCreateWithoutCuratorInput[] | EventBookUncheckedCreateWithoutCuratorInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCuratorInput | EventBookCreateOrConnectWithoutCuratorInput[]
    upsert?: EventBookUpsertWithWhereUniqueWithoutCuratorInput | EventBookUpsertWithWhereUniqueWithoutCuratorInput[]
    createMany?: EventBookCreateManyCuratorInputEnvelope
    set?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    disconnect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    delete?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    update?: EventBookUpdateWithWhereUniqueWithoutCuratorInput | EventBookUpdateWithWhereUniqueWithoutCuratorInput[]
    updateMany?: EventBookUpdateManyWithWhereWithoutCuratorInput | EventBookUpdateManyWithWhereWithoutCuratorInput[]
    deleteMany?: EventBookScalarWhereInput | EventBookScalarWhereInput[]
  }

  export type AthleteCreateNestedOneWithoutDocumentsInput = {
    create?: XOR<AthleteCreateWithoutDocumentsInput, AthleteUncheckedCreateWithoutDocumentsInput>
    connectOrCreate?: AthleteCreateOrConnectWithoutDocumentsInput
    connect?: AthleteWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutVerified_docsInput = {
    create?: XOR<UserCreateWithoutVerified_docsInput, UserUncheckedCreateWithoutVerified_docsInput>
    connectOrCreate?: UserCreateOrConnectWithoutVerified_docsInput
    connect?: UserWhereUniqueInput
  }

  export type EnumDocTypeFieldUpdateOperationsInput = {
    set?: $Enums.DocType
  }

  export type EnumDocStatusFieldUpdateOperationsInput = {
    set?: $Enums.DocStatus
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type AthleteUpdateOneRequiredWithoutDocumentsNestedInput = {
    create?: XOR<AthleteCreateWithoutDocumentsInput, AthleteUncheckedCreateWithoutDocumentsInput>
    connectOrCreate?: AthleteCreateOrConnectWithoutDocumentsInput
    upsert?: AthleteUpsertWithoutDocumentsInput
    connect?: AthleteWhereUniqueInput
    update?: XOR<XOR<AthleteUpdateToOneWithWhereWithoutDocumentsInput, AthleteUpdateWithoutDocumentsInput>, AthleteUncheckedUpdateWithoutDocumentsInput>
  }

  export type UserUpdateOneWithoutVerified_docsNestedInput = {
    create?: XOR<UserCreateWithoutVerified_docsInput, UserUncheckedCreateWithoutVerified_docsInput>
    connectOrCreate?: UserCreateOrConnectWithoutVerified_docsInput
    upsert?: UserUpsertWithoutVerified_docsInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutVerified_docsInput, UserUpdateWithoutVerified_docsInput>, UserUncheckedUpdateWithoutVerified_docsInput>
  }

  export type RegistrationCreateNestedManyWithoutCategoryInput = {
    create?: XOR<RegistrationCreateWithoutCategoryInput, RegistrationUncheckedCreateWithoutCategoryInput> | RegistrationCreateWithoutCategoryInput[] | RegistrationUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutCategoryInput | RegistrationCreateOrConnectWithoutCategoryInput[]
    createMany?: RegistrationCreateManyCategoryInputEnvelope
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
  }

  export type RaceHeatCreateNestedManyWithoutCategoryInput = {
    create?: XOR<RaceHeatCreateWithoutCategoryInput, RaceHeatUncheckedCreateWithoutCategoryInput> | RaceHeatCreateWithoutCategoryInput[] | RaceHeatUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutCategoryInput | RaceHeatCreateOrConnectWithoutCategoryInput[]
    createMany?: RaceHeatCreateManyCategoryInputEnvelope
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
  }

  export type EventBookCreateNestedManyWithoutCategoryInput = {
    create?: XOR<EventBookCreateWithoutCategoryInput, EventBookUncheckedCreateWithoutCategoryInput> | EventBookCreateWithoutCategoryInput[] | EventBookUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCategoryInput | EventBookCreateOrConnectWithoutCategoryInput[]
    createMany?: EventBookCreateManyCategoryInputEnvelope
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
  }

  export type RegistrationUncheckedCreateNestedManyWithoutCategoryInput = {
    create?: XOR<RegistrationCreateWithoutCategoryInput, RegistrationUncheckedCreateWithoutCategoryInput> | RegistrationCreateWithoutCategoryInput[] | RegistrationUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutCategoryInput | RegistrationCreateOrConnectWithoutCategoryInput[]
    createMany?: RegistrationCreateManyCategoryInputEnvelope
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
  }

  export type RaceHeatUncheckedCreateNestedManyWithoutCategoryInput = {
    create?: XOR<RaceHeatCreateWithoutCategoryInput, RaceHeatUncheckedCreateWithoutCategoryInput> | RaceHeatCreateWithoutCategoryInput[] | RaceHeatUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutCategoryInput | RaceHeatCreateOrConnectWithoutCategoryInput[]
    createMany?: RaceHeatCreateManyCategoryInputEnvelope
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
  }

  export type EventBookUncheckedCreateNestedManyWithoutCategoryInput = {
    create?: XOR<EventBookCreateWithoutCategoryInput, EventBookUncheckedCreateWithoutCategoryInput> | EventBookCreateWithoutCategoryInput[] | EventBookUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCategoryInput | EventBookCreateOrConnectWithoutCategoryInput[]
    createMany?: EventBookCreateManyCategoryInputEnvelope
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type EnumGenderFieldUpdateOperationsInput = {
    set?: $Enums.Gender
  }

  export type DecimalFieldUpdateOperationsInput = {
    set?: Decimal | DecimalJsLike | number | string
    increment?: Decimal | DecimalJsLike | number | string
    decrement?: Decimal | DecimalJsLike | number | string
    multiply?: Decimal | DecimalJsLike | number | string
    divide?: Decimal | DecimalJsLike | number | string
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type RegistrationUpdateManyWithoutCategoryNestedInput = {
    create?: XOR<RegistrationCreateWithoutCategoryInput, RegistrationUncheckedCreateWithoutCategoryInput> | RegistrationCreateWithoutCategoryInput[] | RegistrationUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutCategoryInput | RegistrationCreateOrConnectWithoutCategoryInput[]
    upsert?: RegistrationUpsertWithWhereUniqueWithoutCategoryInput | RegistrationUpsertWithWhereUniqueWithoutCategoryInput[]
    createMany?: RegistrationCreateManyCategoryInputEnvelope
    set?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    disconnect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    delete?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    update?: RegistrationUpdateWithWhereUniqueWithoutCategoryInput | RegistrationUpdateWithWhereUniqueWithoutCategoryInput[]
    updateMany?: RegistrationUpdateManyWithWhereWithoutCategoryInput | RegistrationUpdateManyWithWhereWithoutCategoryInput[]
    deleteMany?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
  }

  export type RaceHeatUpdateManyWithoutCategoryNestedInput = {
    create?: XOR<RaceHeatCreateWithoutCategoryInput, RaceHeatUncheckedCreateWithoutCategoryInput> | RaceHeatCreateWithoutCategoryInput[] | RaceHeatUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutCategoryInput | RaceHeatCreateOrConnectWithoutCategoryInput[]
    upsert?: RaceHeatUpsertWithWhereUniqueWithoutCategoryInput | RaceHeatUpsertWithWhereUniqueWithoutCategoryInput[]
    createMany?: RaceHeatCreateManyCategoryInputEnvelope
    set?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    disconnect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    delete?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    update?: RaceHeatUpdateWithWhereUniqueWithoutCategoryInput | RaceHeatUpdateWithWhereUniqueWithoutCategoryInput[]
    updateMany?: RaceHeatUpdateManyWithWhereWithoutCategoryInput | RaceHeatUpdateManyWithWhereWithoutCategoryInput[]
    deleteMany?: RaceHeatScalarWhereInput | RaceHeatScalarWhereInput[]
  }

  export type EventBookUpdateManyWithoutCategoryNestedInput = {
    create?: XOR<EventBookCreateWithoutCategoryInput, EventBookUncheckedCreateWithoutCategoryInput> | EventBookCreateWithoutCategoryInput[] | EventBookUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCategoryInput | EventBookCreateOrConnectWithoutCategoryInput[]
    upsert?: EventBookUpsertWithWhereUniqueWithoutCategoryInput | EventBookUpsertWithWhereUniqueWithoutCategoryInput[]
    createMany?: EventBookCreateManyCategoryInputEnvelope
    set?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    disconnect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    delete?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    update?: EventBookUpdateWithWhereUniqueWithoutCategoryInput | EventBookUpdateWithWhereUniqueWithoutCategoryInput[]
    updateMany?: EventBookUpdateManyWithWhereWithoutCategoryInput | EventBookUpdateManyWithWhereWithoutCategoryInput[]
    deleteMany?: EventBookScalarWhereInput | EventBookScalarWhereInput[]
  }

  export type RegistrationUncheckedUpdateManyWithoutCategoryNestedInput = {
    create?: XOR<RegistrationCreateWithoutCategoryInput, RegistrationUncheckedCreateWithoutCategoryInput> | RegistrationCreateWithoutCategoryInput[] | RegistrationUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutCategoryInput | RegistrationCreateOrConnectWithoutCategoryInput[]
    upsert?: RegistrationUpsertWithWhereUniqueWithoutCategoryInput | RegistrationUpsertWithWhereUniqueWithoutCategoryInput[]
    createMany?: RegistrationCreateManyCategoryInputEnvelope
    set?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    disconnect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    delete?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    update?: RegistrationUpdateWithWhereUniqueWithoutCategoryInput | RegistrationUpdateWithWhereUniqueWithoutCategoryInput[]
    updateMany?: RegistrationUpdateManyWithWhereWithoutCategoryInput | RegistrationUpdateManyWithWhereWithoutCategoryInput[]
    deleteMany?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
  }

  export type RaceHeatUncheckedUpdateManyWithoutCategoryNestedInput = {
    create?: XOR<RaceHeatCreateWithoutCategoryInput, RaceHeatUncheckedCreateWithoutCategoryInput> | RaceHeatCreateWithoutCategoryInput[] | RaceHeatUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: RaceHeatCreateOrConnectWithoutCategoryInput | RaceHeatCreateOrConnectWithoutCategoryInput[]
    upsert?: RaceHeatUpsertWithWhereUniqueWithoutCategoryInput | RaceHeatUpsertWithWhereUniqueWithoutCategoryInput[]
    createMany?: RaceHeatCreateManyCategoryInputEnvelope
    set?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    disconnect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    delete?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    connect?: RaceHeatWhereUniqueInput | RaceHeatWhereUniqueInput[]
    update?: RaceHeatUpdateWithWhereUniqueWithoutCategoryInput | RaceHeatUpdateWithWhereUniqueWithoutCategoryInput[]
    updateMany?: RaceHeatUpdateManyWithWhereWithoutCategoryInput | RaceHeatUpdateManyWithWhereWithoutCategoryInput[]
    deleteMany?: RaceHeatScalarWhereInput | RaceHeatScalarWhereInput[]
  }

  export type EventBookUncheckedUpdateManyWithoutCategoryNestedInput = {
    create?: XOR<EventBookCreateWithoutCategoryInput, EventBookUncheckedCreateWithoutCategoryInput> | EventBookCreateWithoutCategoryInput[] | EventBookUncheckedCreateWithoutCategoryInput[]
    connectOrCreate?: EventBookCreateOrConnectWithoutCategoryInput | EventBookCreateOrConnectWithoutCategoryInput[]
    upsert?: EventBookUpsertWithWhereUniqueWithoutCategoryInput | EventBookUpsertWithWhereUniqueWithoutCategoryInput[]
    createMany?: EventBookCreateManyCategoryInputEnvelope
    set?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    disconnect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    delete?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    connect?: EventBookWhereUniqueInput | EventBookWhereUniqueInput[]
    update?: EventBookUpdateWithWhereUniqueWithoutCategoryInput | EventBookUpdateWithWhereUniqueWithoutCategoryInput[]
    updateMany?: EventBookUpdateManyWithWhereWithoutCategoryInput | EventBookUpdateManyWithWhereWithoutCategoryInput[]
    deleteMany?: EventBookScalarWhereInput | EventBookScalarWhereInput[]
  }

  export type UserCreateNestedOneWithoutAthletesInput = {
    create?: XOR<UserCreateWithoutAthletesInput, UserUncheckedCreateWithoutAthletesInput>
    connectOrCreate?: UserCreateOrConnectWithoutAthletesInput
    connect?: UserWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutVerified_athletesInput = {
    create?: XOR<UserCreateWithoutVerified_athletesInput, UserUncheckedCreateWithoutVerified_athletesInput>
    connectOrCreate?: UserCreateOrConnectWithoutVerified_athletesInput
    connect?: UserWhereUniqueInput
  }

  export type AthleteDocumentCreateNestedManyWithoutAthleteInput = {
    create?: XOR<AthleteDocumentCreateWithoutAthleteInput, AthleteDocumentUncheckedCreateWithoutAthleteInput> | AthleteDocumentCreateWithoutAthleteInput[] | AthleteDocumentUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutAthleteInput | AthleteDocumentCreateOrConnectWithoutAthleteInput[]
    createMany?: AthleteDocumentCreateManyAthleteInputEnvelope
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
  }

  export type RegistrationCreateNestedManyWithoutAthleteInput = {
    create?: XOR<RegistrationCreateWithoutAthleteInput, RegistrationUncheckedCreateWithoutAthleteInput> | RegistrationCreateWithoutAthleteInput[] | RegistrationUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutAthleteInput | RegistrationCreateOrConnectWithoutAthleteInput[]
    createMany?: RegistrationCreateManyAthleteInputEnvelope
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
  }

  export type AthleteDocumentUncheckedCreateNestedManyWithoutAthleteInput = {
    create?: XOR<AthleteDocumentCreateWithoutAthleteInput, AthleteDocumentUncheckedCreateWithoutAthleteInput> | AthleteDocumentCreateWithoutAthleteInput[] | AthleteDocumentUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutAthleteInput | AthleteDocumentCreateOrConnectWithoutAthleteInput[]
    createMany?: AthleteDocumentCreateManyAthleteInputEnvelope
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
  }

  export type RegistrationUncheckedCreateNestedManyWithoutAthleteInput = {
    create?: XOR<RegistrationCreateWithoutAthleteInput, RegistrationUncheckedCreateWithoutAthleteInput> | RegistrationCreateWithoutAthleteInput[] | RegistrationUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutAthleteInput | RegistrationCreateOrConnectWithoutAthleteInput[]
    createMany?: RegistrationCreateManyAthleteInputEnvelope
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
  }

  export type EnumAthleteStatusFieldUpdateOperationsInput = {
    set?: $Enums.AthleteStatus
  }

  export type UserUpdateOneRequiredWithoutAthletesNestedInput = {
    create?: XOR<UserCreateWithoutAthletesInput, UserUncheckedCreateWithoutAthletesInput>
    connectOrCreate?: UserCreateOrConnectWithoutAthletesInput
    upsert?: UserUpsertWithoutAthletesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutAthletesInput, UserUpdateWithoutAthletesInput>, UserUncheckedUpdateWithoutAthletesInput>
  }

  export type UserUpdateOneWithoutVerified_athletesNestedInput = {
    create?: XOR<UserCreateWithoutVerified_athletesInput, UserUncheckedCreateWithoutVerified_athletesInput>
    connectOrCreate?: UserCreateOrConnectWithoutVerified_athletesInput
    upsert?: UserUpsertWithoutVerified_athletesInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutVerified_athletesInput, UserUpdateWithoutVerified_athletesInput>, UserUncheckedUpdateWithoutVerified_athletesInput>
  }

  export type AthleteDocumentUpdateManyWithoutAthleteNestedInput = {
    create?: XOR<AthleteDocumentCreateWithoutAthleteInput, AthleteDocumentUncheckedCreateWithoutAthleteInput> | AthleteDocumentCreateWithoutAthleteInput[] | AthleteDocumentUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutAthleteInput | AthleteDocumentCreateOrConnectWithoutAthleteInput[]
    upsert?: AthleteDocumentUpsertWithWhereUniqueWithoutAthleteInput | AthleteDocumentUpsertWithWhereUniqueWithoutAthleteInput[]
    createMany?: AthleteDocumentCreateManyAthleteInputEnvelope
    set?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    disconnect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    delete?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    update?: AthleteDocumentUpdateWithWhereUniqueWithoutAthleteInput | AthleteDocumentUpdateWithWhereUniqueWithoutAthleteInput[]
    updateMany?: AthleteDocumentUpdateManyWithWhereWithoutAthleteInput | AthleteDocumentUpdateManyWithWhereWithoutAthleteInput[]
    deleteMany?: AthleteDocumentScalarWhereInput | AthleteDocumentScalarWhereInput[]
  }

  export type RegistrationUpdateManyWithoutAthleteNestedInput = {
    create?: XOR<RegistrationCreateWithoutAthleteInput, RegistrationUncheckedCreateWithoutAthleteInput> | RegistrationCreateWithoutAthleteInput[] | RegistrationUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutAthleteInput | RegistrationCreateOrConnectWithoutAthleteInput[]
    upsert?: RegistrationUpsertWithWhereUniqueWithoutAthleteInput | RegistrationUpsertWithWhereUniqueWithoutAthleteInput[]
    createMany?: RegistrationCreateManyAthleteInputEnvelope
    set?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    disconnect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    delete?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    update?: RegistrationUpdateWithWhereUniqueWithoutAthleteInput | RegistrationUpdateWithWhereUniqueWithoutAthleteInput[]
    updateMany?: RegistrationUpdateManyWithWhereWithoutAthleteInput | RegistrationUpdateManyWithWhereWithoutAthleteInput[]
    deleteMany?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
  }

  export type AthleteDocumentUncheckedUpdateManyWithoutAthleteNestedInput = {
    create?: XOR<AthleteDocumentCreateWithoutAthleteInput, AthleteDocumentUncheckedCreateWithoutAthleteInput> | AthleteDocumentCreateWithoutAthleteInput[] | AthleteDocumentUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: AthleteDocumentCreateOrConnectWithoutAthleteInput | AthleteDocumentCreateOrConnectWithoutAthleteInput[]
    upsert?: AthleteDocumentUpsertWithWhereUniqueWithoutAthleteInput | AthleteDocumentUpsertWithWhereUniqueWithoutAthleteInput[]
    createMany?: AthleteDocumentCreateManyAthleteInputEnvelope
    set?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    disconnect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    delete?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    connect?: AthleteDocumentWhereUniqueInput | AthleteDocumentWhereUniqueInput[]
    update?: AthleteDocumentUpdateWithWhereUniqueWithoutAthleteInput | AthleteDocumentUpdateWithWhereUniqueWithoutAthleteInput[]
    updateMany?: AthleteDocumentUpdateManyWithWhereWithoutAthleteInput | AthleteDocumentUpdateManyWithWhereWithoutAthleteInput[]
    deleteMany?: AthleteDocumentScalarWhereInput | AthleteDocumentScalarWhereInput[]
  }

  export type RegistrationUncheckedUpdateManyWithoutAthleteNestedInput = {
    create?: XOR<RegistrationCreateWithoutAthleteInput, RegistrationUncheckedCreateWithoutAthleteInput> | RegistrationCreateWithoutAthleteInput[] | RegistrationUncheckedCreateWithoutAthleteInput[]
    connectOrCreate?: RegistrationCreateOrConnectWithoutAthleteInput | RegistrationCreateOrConnectWithoutAthleteInput[]
    upsert?: RegistrationUpsertWithWhereUniqueWithoutAthleteInput | RegistrationUpsertWithWhereUniqueWithoutAthleteInput[]
    createMany?: RegistrationCreateManyAthleteInputEnvelope
    set?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    disconnect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    delete?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    connect?: RegistrationWhereUniqueInput | RegistrationWhereUniqueInput[]
    update?: RegistrationUpdateWithWhereUniqueWithoutAthleteInput | RegistrationUpdateWithWhereUniqueWithoutAthleteInput[]
    updateMany?: RegistrationUpdateManyWithWhereWithoutAthleteInput | RegistrationUpdateManyWithWhereWithoutAthleteInput[]
    deleteMany?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
  }

  export type AthleteCreateNestedOneWithoutRegistrationsInput = {
    create?: XOR<AthleteCreateWithoutRegistrationsInput, AthleteUncheckedCreateWithoutRegistrationsInput>
    connectOrCreate?: AthleteCreateOrConnectWithoutRegistrationsInput
    connect?: AthleteWhereUniqueInput
  }

  export type SwimmingCategoryCreateNestedOneWithoutRegistrationsInput = {
    create?: XOR<SwimmingCategoryCreateWithoutRegistrationsInput, SwimmingCategoryUncheckedCreateWithoutRegistrationsInput>
    connectOrCreate?: SwimmingCategoryCreateOrConnectWithoutRegistrationsInput
    connect?: SwimmingCategoryWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutRegistrationsInput = {
    create?: XOR<UserCreateWithoutRegistrationsInput, UserUncheckedCreateWithoutRegistrationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutRegistrationsInput
    connect?: UserWhereUniqueInput
  }

  export type PaymentCreateNestedOneWithoutRegistrationInput = {
    create?: XOR<PaymentCreateWithoutRegistrationInput, PaymentUncheckedCreateWithoutRegistrationInput>
    connectOrCreate?: PaymentCreateOrConnectWithoutRegistrationInput
    connect?: PaymentWhereUniqueInput
  }

  export type RaceResultCreateNestedManyWithoutRegistrationInput = {
    create?: XOR<RaceResultCreateWithoutRegistrationInput, RaceResultUncheckedCreateWithoutRegistrationInput> | RaceResultCreateWithoutRegistrationInput[] | RaceResultUncheckedCreateWithoutRegistrationInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRegistrationInput | RaceResultCreateOrConnectWithoutRegistrationInput[]
    createMany?: RaceResultCreateManyRegistrationInputEnvelope
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
  }

  export type PaymentUncheckedCreateNestedOneWithoutRegistrationInput = {
    create?: XOR<PaymentCreateWithoutRegistrationInput, PaymentUncheckedCreateWithoutRegistrationInput>
    connectOrCreate?: PaymentCreateOrConnectWithoutRegistrationInput
    connect?: PaymentWhereUniqueInput
  }

  export type RaceResultUncheckedCreateNestedManyWithoutRegistrationInput = {
    create?: XOR<RaceResultCreateWithoutRegistrationInput, RaceResultUncheckedCreateWithoutRegistrationInput> | RaceResultCreateWithoutRegistrationInput[] | RaceResultUncheckedCreateWithoutRegistrationInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRegistrationInput | RaceResultCreateOrConnectWithoutRegistrationInput[]
    createMany?: RaceResultCreateManyRegistrationInputEnvelope
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
  }

  export type EnumRegistrationStatusFieldUpdateOperationsInput = {
    set?: $Enums.RegistrationStatus
  }

  export type AthleteUpdateOneRequiredWithoutRegistrationsNestedInput = {
    create?: XOR<AthleteCreateWithoutRegistrationsInput, AthleteUncheckedCreateWithoutRegistrationsInput>
    connectOrCreate?: AthleteCreateOrConnectWithoutRegistrationsInput
    upsert?: AthleteUpsertWithoutRegistrationsInput
    connect?: AthleteWhereUniqueInput
    update?: XOR<XOR<AthleteUpdateToOneWithWhereWithoutRegistrationsInput, AthleteUpdateWithoutRegistrationsInput>, AthleteUncheckedUpdateWithoutRegistrationsInput>
  }

  export type SwimmingCategoryUpdateOneRequiredWithoutRegistrationsNestedInput = {
    create?: XOR<SwimmingCategoryCreateWithoutRegistrationsInput, SwimmingCategoryUncheckedCreateWithoutRegistrationsInput>
    connectOrCreate?: SwimmingCategoryCreateOrConnectWithoutRegistrationsInput
    upsert?: SwimmingCategoryUpsertWithoutRegistrationsInput
    connect?: SwimmingCategoryWhereUniqueInput
    update?: XOR<XOR<SwimmingCategoryUpdateToOneWithWhereWithoutRegistrationsInput, SwimmingCategoryUpdateWithoutRegistrationsInput>, SwimmingCategoryUncheckedUpdateWithoutRegistrationsInput>
  }

  export type UserUpdateOneRequiredWithoutRegistrationsNestedInput = {
    create?: XOR<UserCreateWithoutRegistrationsInput, UserUncheckedCreateWithoutRegistrationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutRegistrationsInput
    upsert?: UserUpsertWithoutRegistrationsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutRegistrationsInput, UserUpdateWithoutRegistrationsInput>, UserUncheckedUpdateWithoutRegistrationsInput>
  }

  export type PaymentUpdateOneWithoutRegistrationNestedInput = {
    create?: XOR<PaymentCreateWithoutRegistrationInput, PaymentUncheckedCreateWithoutRegistrationInput>
    connectOrCreate?: PaymentCreateOrConnectWithoutRegistrationInput
    upsert?: PaymentUpsertWithoutRegistrationInput
    disconnect?: PaymentWhereInput | boolean
    delete?: PaymentWhereInput | boolean
    connect?: PaymentWhereUniqueInput
    update?: XOR<XOR<PaymentUpdateToOneWithWhereWithoutRegistrationInput, PaymentUpdateWithoutRegistrationInput>, PaymentUncheckedUpdateWithoutRegistrationInput>
  }

  export type RaceResultUpdateManyWithoutRegistrationNestedInput = {
    create?: XOR<RaceResultCreateWithoutRegistrationInput, RaceResultUncheckedCreateWithoutRegistrationInput> | RaceResultCreateWithoutRegistrationInput[] | RaceResultUncheckedCreateWithoutRegistrationInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRegistrationInput | RaceResultCreateOrConnectWithoutRegistrationInput[]
    upsert?: RaceResultUpsertWithWhereUniqueWithoutRegistrationInput | RaceResultUpsertWithWhereUniqueWithoutRegistrationInput[]
    createMany?: RaceResultCreateManyRegistrationInputEnvelope
    set?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    disconnect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    delete?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    update?: RaceResultUpdateWithWhereUniqueWithoutRegistrationInput | RaceResultUpdateWithWhereUniqueWithoutRegistrationInput[]
    updateMany?: RaceResultUpdateManyWithWhereWithoutRegistrationInput | RaceResultUpdateManyWithWhereWithoutRegistrationInput[]
    deleteMany?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
  }

  export type PaymentUncheckedUpdateOneWithoutRegistrationNestedInput = {
    create?: XOR<PaymentCreateWithoutRegistrationInput, PaymentUncheckedCreateWithoutRegistrationInput>
    connectOrCreate?: PaymentCreateOrConnectWithoutRegistrationInput
    upsert?: PaymentUpsertWithoutRegistrationInput
    disconnect?: PaymentWhereInput | boolean
    delete?: PaymentWhereInput | boolean
    connect?: PaymentWhereUniqueInput
    update?: XOR<XOR<PaymentUpdateToOneWithWhereWithoutRegistrationInput, PaymentUpdateWithoutRegistrationInput>, PaymentUncheckedUpdateWithoutRegistrationInput>
  }

  export type RaceResultUncheckedUpdateManyWithoutRegistrationNestedInput = {
    create?: XOR<RaceResultCreateWithoutRegistrationInput, RaceResultUncheckedCreateWithoutRegistrationInput> | RaceResultCreateWithoutRegistrationInput[] | RaceResultUncheckedCreateWithoutRegistrationInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutRegistrationInput | RaceResultCreateOrConnectWithoutRegistrationInput[]
    upsert?: RaceResultUpsertWithWhereUniqueWithoutRegistrationInput | RaceResultUpsertWithWhereUniqueWithoutRegistrationInput[]
    createMany?: RaceResultCreateManyRegistrationInputEnvelope
    set?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    disconnect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    delete?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    update?: RaceResultUpdateWithWhereUniqueWithoutRegistrationInput | RaceResultUpdateWithWhereUniqueWithoutRegistrationInput[]
    updateMany?: RaceResultUpdateManyWithWhereWithoutRegistrationInput | RaceResultUpdateManyWithWhereWithoutRegistrationInput[]
    deleteMany?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
  }

  export type RegistrationCreateNestedOneWithoutPaymentInput = {
    create?: XOR<RegistrationCreateWithoutPaymentInput, RegistrationUncheckedCreateWithoutPaymentInput>
    connectOrCreate?: RegistrationCreateOrConnectWithoutPaymentInput
    connect?: RegistrationWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutPaymentsInput = {
    create?: XOR<UserCreateWithoutPaymentsInput, UserUncheckedCreateWithoutPaymentsInput>
    connectOrCreate?: UserCreateOrConnectWithoutPaymentsInput
    connect?: UserWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutVerified_paymentsInput = {
    create?: XOR<UserCreateWithoutVerified_paymentsInput, UserUncheckedCreateWithoutVerified_paymentsInput>
    connectOrCreate?: UserCreateOrConnectWithoutVerified_paymentsInput
    connect?: UserWhereUniqueInput
  }

  export type EnumPaymentStatusFieldUpdateOperationsInput = {
    set?: $Enums.PaymentStatus
  }

  export type RegistrationUpdateOneRequiredWithoutPaymentNestedInput = {
    create?: XOR<RegistrationCreateWithoutPaymentInput, RegistrationUncheckedCreateWithoutPaymentInput>
    connectOrCreate?: RegistrationCreateOrConnectWithoutPaymentInput
    upsert?: RegistrationUpsertWithoutPaymentInput
    connect?: RegistrationWhereUniqueInput
    update?: XOR<XOR<RegistrationUpdateToOneWithWhereWithoutPaymentInput, RegistrationUpdateWithoutPaymentInput>, RegistrationUncheckedUpdateWithoutPaymentInput>
  }

  export type UserUpdateOneRequiredWithoutPaymentsNestedInput = {
    create?: XOR<UserCreateWithoutPaymentsInput, UserUncheckedCreateWithoutPaymentsInput>
    connectOrCreate?: UserCreateOrConnectWithoutPaymentsInput
    upsert?: UserUpsertWithoutPaymentsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutPaymentsInput, UserUpdateWithoutPaymentsInput>, UserUncheckedUpdateWithoutPaymentsInput>
  }

  export type UserUpdateOneWithoutVerified_paymentsNestedInput = {
    create?: XOR<UserCreateWithoutVerified_paymentsInput, UserUncheckedCreateWithoutVerified_paymentsInput>
    connectOrCreate?: UserCreateOrConnectWithoutVerified_paymentsInput
    upsert?: UserUpsertWithoutVerified_paymentsInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutVerified_paymentsInput, UserUpdateWithoutVerified_paymentsInput>, UserUncheckedUpdateWithoutVerified_paymentsInput>
  }

  export type SwimmingCategoryCreateNestedOneWithoutRace_heatsInput = {
    create?: XOR<SwimmingCategoryCreateWithoutRace_heatsInput, SwimmingCategoryUncheckedCreateWithoutRace_heatsInput>
    connectOrCreate?: SwimmingCategoryCreateOrConnectWithoutRace_heatsInput
    connect?: SwimmingCategoryWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutAssigned_heatsInput = {
    create?: XOR<UserCreateWithoutAssigned_heatsInput, UserUncheckedCreateWithoutAssigned_heatsInput>
    connectOrCreate?: UserCreateOrConnectWithoutAssigned_heatsInput
    connect?: UserWhereUniqueInput
  }

  export type RaceResultCreateNestedManyWithoutHeatInput = {
    create?: XOR<RaceResultCreateWithoutHeatInput, RaceResultUncheckedCreateWithoutHeatInput> | RaceResultCreateWithoutHeatInput[] | RaceResultUncheckedCreateWithoutHeatInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutHeatInput | RaceResultCreateOrConnectWithoutHeatInput[]
    createMany?: RaceResultCreateManyHeatInputEnvelope
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
  }

  export type RaceResultUncheckedCreateNestedManyWithoutHeatInput = {
    create?: XOR<RaceResultCreateWithoutHeatInput, RaceResultUncheckedCreateWithoutHeatInput> | RaceResultCreateWithoutHeatInput[] | RaceResultUncheckedCreateWithoutHeatInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutHeatInput | RaceResultCreateOrConnectWithoutHeatInput[]
    createMany?: RaceResultCreateManyHeatInputEnvelope
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
  }

  export type EnumHeatStatusFieldUpdateOperationsInput = {
    set?: $Enums.HeatStatus
  }

  export type SwimmingCategoryUpdateOneRequiredWithoutRace_heatsNestedInput = {
    create?: XOR<SwimmingCategoryCreateWithoutRace_heatsInput, SwimmingCategoryUncheckedCreateWithoutRace_heatsInput>
    connectOrCreate?: SwimmingCategoryCreateOrConnectWithoutRace_heatsInput
    upsert?: SwimmingCategoryUpsertWithoutRace_heatsInput
    connect?: SwimmingCategoryWhereUniqueInput
    update?: XOR<XOR<SwimmingCategoryUpdateToOneWithWhereWithoutRace_heatsInput, SwimmingCategoryUpdateWithoutRace_heatsInput>, SwimmingCategoryUncheckedUpdateWithoutRace_heatsInput>
  }

  export type UserUpdateOneWithoutAssigned_heatsNestedInput = {
    create?: XOR<UserCreateWithoutAssigned_heatsInput, UserUncheckedCreateWithoutAssigned_heatsInput>
    connectOrCreate?: UserCreateOrConnectWithoutAssigned_heatsInput
    upsert?: UserUpsertWithoutAssigned_heatsInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutAssigned_heatsInput, UserUpdateWithoutAssigned_heatsInput>, UserUncheckedUpdateWithoutAssigned_heatsInput>
  }

  export type RaceResultUpdateManyWithoutHeatNestedInput = {
    create?: XOR<RaceResultCreateWithoutHeatInput, RaceResultUncheckedCreateWithoutHeatInput> | RaceResultCreateWithoutHeatInput[] | RaceResultUncheckedCreateWithoutHeatInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutHeatInput | RaceResultCreateOrConnectWithoutHeatInput[]
    upsert?: RaceResultUpsertWithWhereUniqueWithoutHeatInput | RaceResultUpsertWithWhereUniqueWithoutHeatInput[]
    createMany?: RaceResultCreateManyHeatInputEnvelope
    set?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    disconnect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    delete?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    update?: RaceResultUpdateWithWhereUniqueWithoutHeatInput | RaceResultUpdateWithWhereUniqueWithoutHeatInput[]
    updateMany?: RaceResultUpdateManyWithWhereWithoutHeatInput | RaceResultUpdateManyWithWhereWithoutHeatInput[]
    deleteMany?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
  }

  export type RaceResultUncheckedUpdateManyWithoutHeatNestedInput = {
    create?: XOR<RaceResultCreateWithoutHeatInput, RaceResultUncheckedCreateWithoutHeatInput> | RaceResultCreateWithoutHeatInput[] | RaceResultUncheckedCreateWithoutHeatInput[]
    connectOrCreate?: RaceResultCreateOrConnectWithoutHeatInput | RaceResultCreateOrConnectWithoutHeatInput[]
    upsert?: RaceResultUpsertWithWhereUniqueWithoutHeatInput | RaceResultUpsertWithWhereUniqueWithoutHeatInput[]
    createMany?: RaceResultCreateManyHeatInputEnvelope
    set?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    disconnect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    delete?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    connect?: RaceResultWhereUniqueInput | RaceResultWhereUniqueInput[]
    update?: RaceResultUpdateWithWhereUniqueWithoutHeatInput | RaceResultUpdateWithWhereUniqueWithoutHeatInput[]
    updateMany?: RaceResultUpdateManyWithWhereWithoutHeatInput | RaceResultUpdateManyWithWhereWithoutHeatInput[]
    deleteMany?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
  }

  export type RaceHeatCreateNestedOneWithoutResultsInput = {
    create?: XOR<RaceHeatCreateWithoutResultsInput, RaceHeatUncheckedCreateWithoutResultsInput>
    connectOrCreate?: RaceHeatCreateOrConnectWithoutResultsInput
    connect?: RaceHeatWhereUniqueInput
  }

  export type RegistrationCreateNestedOneWithoutRace_resultsInput = {
    create?: XOR<RegistrationCreateWithoutRace_resultsInput, RegistrationUncheckedCreateWithoutRace_resultsInput>
    connectOrCreate?: RegistrationCreateOrConnectWithoutRace_resultsInput
    connect?: RegistrationWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutRecorded_resultsInput = {
    create?: XOR<UserCreateWithoutRecorded_resultsInput, UserUncheckedCreateWithoutRecorded_resultsInput>
    connectOrCreate?: UserCreateOrConnectWithoutRecorded_resultsInput
    connect?: UserWhereUniqueInput
  }

  export type RaceHeatUpdateOneRequiredWithoutResultsNestedInput = {
    create?: XOR<RaceHeatCreateWithoutResultsInput, RaceHeatUncheckedCreateWithoutResultsInput>
    connectOrCreate?: RaceHeatCreateOrConnectWithoutResultsInput
    upsert?: RaceHeatUpsertWithoutResultsInput
    connect?: RaceHeatWhereUniqueInput
    update?: XOR<XOR<RaceHeatUpdateToOneWithWhereWithoutResultsInput, RaceHeatUpdateWithoutResultsInput>, RaceHeatUncheckedUpdateWithoutResultsInput>
  }

  export type RegistrationUpdateOneRequiredWithoutRace_resultsNestedInput = {
    create?: XOR<RegistrationCreateWithoutRace_resultsInput, RegistrationUncheckedCreateWithoutRace_resultsInput>
    connectOrCreate?: RegistrationCreateOrConnectWithoutRace_resultsInput
    upsert?: RegistrationUpsertWithoutRace_resultsInput
    connect?: RegistrationWhereUniqueInput
    update?: XOR<XOR<RegistrationUpdateToOneWithWhereWithoutRace_resultsInput, RegistrationUpdateWithoutRace_resultsInput>, RegistrationUncheckedUpdateWithoutRace_resultsInput>
  }

  export type UserUpdateOneWithoutRecorded_resultsNestedInput = {
    create?: XOR<UserCreateWithoutRecorded_resultsInput, UserUncheckedCreateWithoutRecorded_resultsInput>
    connectOrCreate?: UserCreateOrConnectWithoutRecorded_resultsInput
    upsert?: UserUpsertWithoutRecorded_resultsInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutRecorded_resultsInput, UserUpdateWithoutRecorded_resultsInput>, UserUncheckedUpdateWithoutRecorded_resultsInput>
  }

  export type UserCreateNestedOneWithoutNotificationsInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput
    connect?: UserWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutSent_notificationsInput = {
    create?: XOR<UserCreateWithoutSent_notificationsInput, UserUncheckedCreateWithoutSent_notificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutSent_notificationsInput
    connect?: UserWhereUniqueInput
  }

  export type EnumNotifTypeFieldUpdateOperationsInput = {
    set?: $Enums.NotifType
  }

  export type UserUpdateOneRequiredWithoutNotificationsNestedInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput
    upsert?: UserUpsertWithoutNotificationsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutNotificationsInput, UserUpdateWithoutNotificationsInput>, UserUncheckedUpdateWithoutNotificationsInput>
  }

  export type UserUpdateOneWithoutSent_notificationsNestedInput = {
    create?: XOR<UserCreateWithoutSent_notificationsInput, UserUncheckedCreateWithoutSent_notificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutSent_notificationsInput
    upsert?: UserUpsertWithoutSent_notificationsInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutSent_notificationsInput, UserUpdateWithoutSent_notificationsInput>, UserUncheckedUpdateWithoutSent_notificationsInput>
  }

  export type SwimmingCategoryCreateNestedOneWithoutEvent_booksInput = {
    create?: XOR<SwimmingCategoryCreateWithoutEvent_booksInput, SwimmingCategoryUncheckedCreateWithoutEvent_booksInput>
    connectOrCreate?: SwimmingCategoryCreateOrConnectWithoutEvent_booksInput
    connect?: SwimmingCategoryWhereUniqueInput
  }

  export type UserCreateNestedOneWithoutCurated_booksInput = {
    create?: XOR<UserCreateWithoutCurated_booksInput, UserUncheckedCreateWithoutCurated_booksInput>
    connectOrCreate?: UserCreateOrConnectWithoutCurated_booksInput
    connect?: UserWhereUniqueInput
  }

  export type EnumBookTypeFieldUpdateOperationsInput = {
    set?: $Enums.BookType
  }

  export type SwimmingCategoryUpdateOneRequiredWithoutEvent_booksNestedInput = {
    create?: XOR<SwimmingCategoryCreateWithoutEvent_booksInput, SwimmingCategoryUncheckedCreateWithoutEvent_booksInput>
    connectOrCreate?: SwimmingCategoryCreateOrConnectWithoutEvent_booksInput
    upsert?: SwimmingCategoryUpsertWithoutEvent_booksInput
    connect?: SwimmingCategoryWhereUniqueInput
    update?: XOR<XOR<SwimmingCategoryUpdateToOneWithWhereWithoutEvent_booksInput, SwimmingCategoryUpdateWithoutEvent_booksInput>, SwimmingCategoryUncheckedUpdateWithoutEvent_booksInput>
  }

  export type UserUpdateOneWithoutCurated_booksNestedInput = {
    create?: XOR<UserCreateWithoutCurated_booksInput, UserUncheckedCreateWithoutCurated_booksInput>
    connectOrCreate?: UserCreateOrConnectWithoutCurated_booksInput
    upsert?: UserUpsertWithoutCurated_booksInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutCurated_booksInput, UserUpdateWithoutCurated_booksInput>, UserUncheckedUpdateWithoutCurated_booksInput>
  }

  export type NestedUuidFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidFilter<$PrismaModel> | string
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedEnumRoleFilter<$PrismaModel = never> = {
    equals?: $Enums.Role | EnumRoleFieldRefInput<$PrismaModel>
    in?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumRoleFilter<$PrismaModel> | $Enums.Role
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedUuidNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidNullableFilter<$PrismaModel> | string | null
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedUuidWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedEnumRoleWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.Role | EnumRoleFieldRefInput<$PrismaModel>
    in?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    notIn?: $Enums.Role[] | ListEnumRoleFieldRefInput<$PrismaModel>
    not?: NestedEnumRoleWithAggregatesFilter<$PrismaModel> | $Enums.Role
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRoleFilter<$PrismaModel>
    _max?: NestedEnumRoleFilter<$PrismaModel>
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedUuidNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedEnumDocTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.DocType | EnumDocTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDocTypeFilter<$PrismaModel> | $Enums.DocType
  }

  export type NestedEnumDocStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.DocStatus | EnumDocStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocStatusFilter<$PrismaModel> | $Enums.DocStatus
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedEnumDocTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DocType | EnumDocTypeFieldRefInput<$PrismaModel>
    in?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocType[] | ListEnumDocTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumDocTypeWithAggregatesFilter<$PrismaModel> | $Enums.DocType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDocTypeFilter<$PrismaModel>
    _max?: NestedEnumDocTypeFilter<$PrismaModel>
  }

  export type NestedEnumDocStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.DocStatus | EnumDocStatusFieldRefInput<$PrismaModel>
    in?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.DocStatus[] | ListEnumDocStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumDocStatusWithAggregatesFilter<$PrismaModel> | $Enums.DocStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumDocStatusFilter<$PrismaModel>
    _max?: NestedEnumDocStatusFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedEnumGenderFilter<$PrismaModel = never> = {
    equals?: $Enums.Gender | EnumGenderFieldRefInput<$PrismaModel>
    in?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    notIn?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    not?: NestedEnumGenderFilter<$PrismaModel> | $Enums.Gender
  }

  export type NestedDecimalFilter<$PrismaModel = never> = {
    equals?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    in?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    notIn?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    lt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    lte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    not?: NestedDecimalFilter<$PrismaModel> | Decimal | DecimalJsLike | number | string
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedEnumGenderWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.Gender | EnumGenderFieldRefInput<$PrismaModel>
    in?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    notIn?: $Enums.Gender[] | ListEnumGenderFieldRefInput<$PrismaModel>
    not?: NestedEnumGenderWithAggregatesFilter<$PrismaModel> | $Enums.Gender
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumGenderFilter<$PrismaModel>
    _max?: NestedEnumGenderFilter<$PrismaModel>
  }

  export type NestedDecimalWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    in?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    notIn?: Decimal[] | DecimalJsLike[] | number[] | string[] | ListDecimalFieldRefInput<$PrismaModel>
    lt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    lte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gt?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    gte?: Decimal | DecimalJsLike | number | string | DecimalFieldRefInput<$PrismaModel>
    not?: NestedDecimalWithAggregatesFilter<$PrismaModel> | Decimal | DecimalJsLike | number | string
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedDecimalFilter<$PrismaModel>
    _sum?: NestedDecimalFilter<$PrismaModel>
    _min?: NestedDecimalFilter<$PrismaModel>
    _max?: NestedDecimalFilter<$PrismaModel>
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedEnumAthleteStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.AthleteStatus | EnumAthleteStatusFieldRefInput<$PrismaModel>
    in?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumAthleteStatusFilter<$PrismaModel> | $Enums.AthleteStatus
  }

  export type NestedEnumAthleteStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.AthleteStatus | EnumAthleteStatusFieldRefInput<$PrismaModel>
    in?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.AthleteStatus[] | ListEnumAthleteStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumAthleteStatusWithAggregatesFilter<$PrismaModel> | $Enums.AthleteStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumAthleteStatusFilter<$PrismaModel>
    _max?: NestedEnumAthleteStatusFilter<$PrismaModel>
  }

  export type NestedEnumRegistrationStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.RegistrationStatus | EnumRegistrationStatusFieldRefInput<$PrismaModel>
    in?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumRegistrationStatusFilter<$PrismaModel> | $Enums.RegistrationStatus
  }

  export type NestedEnumRegistrationStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.RegistrationStatus | EnumRegistrationStatusFieldRefInput<$PrismaModel>
    in?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.RegistrationStatus[] | ListEnumRegistrationStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumRegistrationStatusWithAggregatesFilter<$PrismaModel> | $Enums.RegistrationStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumRegistrationStatusFilter<$PrismaModel>
    _max?: NestedEnumRegistrationStatusFilter<$PrismaModel>
  }

  export type NestedEnumPaymentStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.PaymentStatus | EnumPaymentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumPaymentStatusFilter<$PrismaModel> | $Enums.PaymentStatus
  }

  export type NestedEnumPaymentStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.PaymentStatus | EnumPaymentStatusFieldRefInput<$PrismaModel>
    in?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.PaymentStatus[] | ListEnumPaymentStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumPaymentStatusWithAggregatesFilter<$PrismaModel> | $Enums.PaymentStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumPaymentStatusFilter<$PrismaModel>
    _max?: NestedEnumPaymentStatusFilter<$PrismaModel>
  }

  export type NestedEnumHeatStatusFilter<$PrismaModel = never> = {
    equals?: $Enums.HeatStatus | EnumHeatStatusFieldRefInput<$PrismaModel>
    in?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumHeatStatusFilter<$PrismaModel> | $Enums.HeatStatus
  }

  export type NestedEnumHeatStatusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.HeatStatus | EnumHeatStatusFieldRefInput<$PrismaModel>
    in?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    notIn?: $Enums.HeatStatus[] | ListEnumHeatStatusFieldRefInput<$PrismaModel>
    not?: NestedEnumHeatStatusWithAggregatesFilter<$PrismaModel> | $Enums.HeatStatus
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumHeatStatusFilter<$PrismaModel>
    _max?: NestedEnumHeatStatusFilter<$PrismaModel>
  }

  export type NestedEnumNotifTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.NotifType | EnumNotifTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumNotifTypeFilter<$PrismaModel> | $Enums.NotifType
  }

  export type NestedEnumNotifTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.NotifType | EnumNotifTypeFieldRefInput<$PrismaModel>
    in?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.NotifType[] | ListEnumNotifTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumNotifTypeWithAggregatesFilter<$PrismaModel> | $Enums.NotifType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumNotifTypeFilter<$PrismaModel>
    _max?: NestedEnumNotifTypeFilter<$PrismaModel>
  }

  export type NestedEnumBookTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.BookType | EnumBookTypeFieldRefInput<$PrismaModel>
    in?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumBookTypeFilter<$PrismaModel> | $Enums.BookType
  }

  export type NestedEnumBookTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.BookType | EnumBookTypeFieldRefInput<$PrismaModel>
    in?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.BookType[] | ListEnumBookTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumBookTypeWithAggregatesFilter<$PrismaModel> | $Enums.BookType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumBookTypeFilter<$PrismaModel>
    _max?: NestedEnumBookTypeFilter<$PrismaModel>
  }

  export type UserCreateWithoutCreated_usersInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutCreated_usersInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutCreated_usersInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutCreated_usersInput, UserUncheckedCreateWithoutCreated_usersInput>
  }

  export type UserCreateWithoutCreatorInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutCreatorInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutCreatorInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutCreatorInput, UserUncheckedCreateWithoutCreatorInput>
  }

  export type UserCreateManyCreatorInputEnvelope = {
    data: UserCreateManyCreatorInput | UserCreateManyCreatorInput[]
    skipDuplicates?: boolean
  }

  export type AthleteCreateWithoutManagerInput = {
    id?: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    verifier?: UserCreateNestedOneWithoutVerified_athletesInput
    documents?: AthleteDocumentCreateNestedManyWithoutAthleteInput
    registrations?: RegistrationCreateNestedManyWithoutAthleteInput
  }

  export type AthleteUncheckedCreateWithoutManagerInput = {
    id?: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    documents?: AthleteDocumentUncheckedCreateNestedManyWithoutAthleteInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutAthleteInput
  }

  export type AthleteCreateOrConnectWithoutManagerInput = {
    where: AthleteWhereUniqueInput
    create: XOR<AthleteCreateWithoutManagerInput, AthleteUncheckedCreateWithoutManagerInput>
  }

  export type AthleteCreateManyManagerInputEnvelope = {
    data: AthleteCreateManyManagerInput | AthleteCreateManyManagerInput[]
    skipDuplicates?: boolean
  }

  export type RegistrationCreateWithoutManagerInput = {
    id?: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    athlete: AthleteCreateNestedOneWithoutRegistrationsInput
    category: SwimmingCategoryCreateNestedOneWithoutRegistrationsInput
    payment?: PaymentCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationUncheckedCreateWithoutManagerInput = {
    id?: string
    athlete_id: string
    category_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    payment?: PaymentUncheckedCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultUncheckedCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationCreateOrConnectWithoutManagerInput = {
    where: RegistrationWhereUniqueInput
    create: XOR<RegistrationCreateWithoutManagerInput, RegistrationUncheckedCreateWithoutManagerInput>
  }

  export type RegistrationCreateManyManagerInputEnvelope = {
    data: RegistrationCreateManyManagerInput | RegistrationCreateManyManagerInput[]
    skipDuplicates?: boolean
  }

  export type PaymentCreateWithoutManagerInput = {
    id?: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
    registration: RegistrationCreateNestedOneWithoutPaymentInput
    verifier?: UserCreateNestedOneWithoutVerified_paymentsInput
  }

  export type PaymentUncheckedCreateWithoutManagerInput = {
    id?: string
    registration_id: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
  }

  export type PaymentCreateOrConnectWithoutManagerInput = {
    where: PaymentWhereUniqueInput
    create: XOR<PaymentCreateWithoutManagerInput, PaymentUncheckedCreateWithoutManagerInput>
  }

  export type PaymentCreateManyManagerInputEnvelope = {
    data: PaymentCreateManyManagerInput | PaymentCreateManyManagerInput[]
    skipDuplicates?: boolean
  }

  export type RaceHeatCreateWithoutAssigned_refereeInput = {
    id?: string
    heat_number: number
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
    category: SwimmingCategoryCreateNestedOneWithoutRace_heatsInput
    results?: RaceResultCreateNestedManyWithoutHeatInput
  }

  export type RaceHeatUncheckedCreateWithoutAssigned_refereeInput = {
    id?: string
    category_id: string
    heat_number: number
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
    results?: RaceResultUncheckedCreateNestedManyWithoutHeatInput
  }

  export type RaceHeatCreateOrConnectWithoutAssigned_refereeInput = {
    where: RaceHeatWhereUniqueInput
    create: XOR<RaceHeatCreateWithoutAssigned_refereeInput, RaceHeatUncheckedCreateWithoutAssigned_refereeInput>
  }

  export type RaceHeatCreateManyAssigned_refereeInputEnvelope = {
    data: RaceHeatCreateManyAssigned_refereeInput | RaceHeatCreateManyAssigned_refereeInput[]
    skipDuplicates?: boolean
  }

  export type RaceResultCreateWithoutRecorderInput = {
    id?: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_at?: Date | string
    heat: RaceHeatCreateNestedOneWithoutResultsInput
    registration: RegistrationCreateNestedOneWithoutRace_resultsInput
  }

  export type RaceResultUncheckedCreateWithoutRecorderInput = {
    id?: string
    heat_id: string
    registration_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_at?: Date | string
  }

  export type RaceResultCreateOrConnectWithoutRecorderInput = {
    where: RaceResultWhereUniqueInput
    create: XOR<RaceResultCreateWithoutRecorderInput, RaceResultUncheckedCreateWithoutRecorderInput>
  }

  export type RaceResultCreateManyRecorderInputEnvelope = {
    data: RaceResultCreateManyRecorderInput | RaceResultCreateManyRecorderInput[]
    skipDuplicates?: boolean
  }

  export type NotificationCreateWithoutRecipientInput = {
    id?: string
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
    sender?: UserCreateNestedOneWithoutSent_notificationsInput
  }

  export type NotificationUncheckedCreateWithoutRecipientInput = {
    id?: string
    sender_id?: string | null
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
  }

  export type NotificationCreateOrConnectWithoutRecipientInput = {
    where: NotificationWhereUniqueInput
    create: XOR<NotificationCreateWithoutRecipientInput, NotificationUncheckedCreateWithoutRecipientInput>
  }

  export type NotificationCreateManyRecipientInputEnvelope = {
    data: NotificationCreateManyRecipientInput | NotificationCreateManyRecipientInput[]
    skipDuplicates?: boolean
  }

  export type NotificationCreateWithoutSenderInput = {
    id?: string
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
    recipient: UserCreateNestedOneWithoutNotificationsInput
  }

  export type NotificationUncheckedCreateWithoutSenderInput = {
    id?: string
    recipient_id: string
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
  }

  export type NotificationCreateOrConnectWithoutSenderInput = {
    where: NotificationWhereUniqueInput
    create: XOR<NotificationCreateWithoutSenderInput, NotificationUncheckedCreateWithoutSenderInput>
  }

  export type NotificationCreateManySenderInputEnvelope = {
    data: NotificationCreateManySenderInput | NotificationCreateManySenderInput[]
    skipDuplicates?: boolean
  }

  export type AthleteCreateWithoutVerifierInput = {
    id?: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    manager: UserCreateNestedOneWithoutAthletesInput
    documents?: AthleteDocumentCreateNestedManyWithoutAthleteInput
    registrations?: RegistrationCreateNestedManyWithoutAthleteInput
  }

  export type AthleteUncheckedCreateWithoutVerifierInput = {
    id?: string
    manager_id: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    documents?: AthleteDocumentUncheckedCreateNestedManyWithoutAthleteInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutAthleteInput
  }

  export type AthleteCreateOrConnectWithoutVerifierInput = {
    where: AthleteWhereUniqueInput
    create: XOR<AthleteCreateWithoutVerifierInput, AthleteUncheckedCreateWithoutVerifierInput>
  }

  export type AthleteCreateManyVerifierInputEnvelope = {
    data: AthleteCreateManyVerifierInput | AthleteCreateManyVerifierInput[]
    skipDuplicates?: boolean
  }

  export type AthleteDocumentCreateWithoutVerifierInput = {
    id?: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
    athlete: AthleteCreateNestedOneWithoutDocumentsInput
  }

  export type AthleteDocumentUncheckedCreateWithoutVerifierInput = {
    id?: string
    athlete_id: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
  }

  export type AthleteDocumentCreateOrConnectWithoutVerifierInput = {
    where: AthleteDocumentWhereUniqueInput
    create: XOR<AthleteDocumentCreateWithoutVerifierInput, AthleteDocumentUncheckedCreateWithoutVerifierInput>
  }

  export type AthleteDocumentCreateManyVerifierInputEnvelope = {
    data: AthleteDocumentCreateManyVerifierInput | AthleteDocumentCreateManyVerifierInput[]
    skipDuplicates?: boolean
  }

  export type PaymentCreateWithoutVerifierInput = {
    id?: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
    registration: RegistrationCreateNestedOneWithoutPaymentInput
    manager: UserCreateNestedOneWithoutPaymentsInput
  }

  export type PaymentUncheckedCreateWithoutVerifierInput = {
    id?: string
    registration_id: string
    manager_id: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
  }

  export type PaymentCreateOrConnectWithoutVerifierInput = {
    where: PaymentWhereUniqueInput
    create: XOR<PaymentCreateWithoutVerifierInput, PaymentUncheckedCreateWithoutVerifierInput>
  }

  export type PaymentCreateManyVerifierInputEnvelope = {
    data: PaymentCreateManyVerifierInput | PaymentCreateManyVerifierInput[]
    skipDuplicates?: boolean
  }

  export type EventBookCreateWithoutCuratorInput = {
    id?: string
    type: $Enums.BookType
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
    category: SwimmingCategoryCreateNestedOneWithoutEvent_booksInput
  }

  export type EventBookUncheckedCreateWithoutCuratorInput = {
    id?: string
    type: $Enums.BookType
    category_id: string
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
  }

  export type EventBookCreateOrConnectWithoutCuratorInput = {
    where: EventBookWhereUniqueInput
    create: XOR<EventBookCreateWithoutCuratorInput, EventBookUncheckedCreateWithoutCuratorInput>
  }

  export type EventBookCreateManyCuratorInputEnvelope = {
    data: EventBookCreateManyCuratorInput | EventBookCreateManyCuratorInput[]
    skipDuplicates?: boolean
  }

  export type UserUpsertWithoutCreated_usersInput = {
    update: XOR<UserUpdateWithoutCreated_usersInput, UserUncheckedUpdateWithoutCreated_usersInput>
    create: XOR<UserCreateWithoutCreated_usersInput, UserUncheckedCreateWithoutCreated_usersInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutCreated_usersInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutCreated_usersInput, UserUncheckedUpdateWithoutCreated_usersInput>
  }

  export type UserUpdateWithoutCreated_usersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutCreated_usersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type UserUpsertWithWhereUniqueWithoutCreatorInput = {
    where: UserWhereUniqueInput
    update: XOR<UserUpdateWithoutCreatorInput, UserUncheckedUpdateWithoutCreatorInput>
    create: XOR<UserCreateWithoutCreatorInput, UserUncheckedCreateWithoutCreatorInput>
  }

  export type UserUpdateWithWhereUniqueWithoutCreatorInput = {
    where: UserWhereUniqueInput
    data: XOR<UserUpdateWithoutCreatorInput, UserUncheckedUpdateWithoutCreatorInput>
  }

  export type UserUpdateManyWithWhereWithoutCreatorInput = {
    where: UserScalarWhereInput
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyWithoutCreatorInput>
  }

  export type UserScalarWhereInput = {
    AND?: UserScalarWhereInput | UserScalarWhereInput[]
    OR?: UserScalarWhereInput[]
    NOT?: UserScalarWhereInput | UserScalarWhereInput[]
    id?: UuidFilter<"User"> | string
    name?: StringFilter<"User"> | string
    username?: StringNullableFilter<"User"> | string | null
    email?: StringFilter<"User"> | string
    password_hash?: StringFilter<"User"> | string
    role?: EnumRoleFilter<"User"> | $Enums.Role
    institution?: StringNullableFilter<"User"> | string | null
    is_active?: BoolFilter<"User"> | boolean
    created_by?: UuidNullableFilter<"User"> | string | null
    created_at?: DateTimeFilter<"User"> | Date | string
    updated_at?: DateTimeFilter<"User"> | Date | string
  }

  export type AthleteUpsertWithWhereUniqueWithoutManagerInput = {
    where: AthleteWhereUniqueInput
    update: XOR<AthleteUpdateWithoutManagerInput, AthleteUncheckedUpdateWithoutManagerInput>
    create: XOR<AthleteCreateWithoutManagerInput, AthleteUncheckedCreateWithoutManagerInput>
  }

  export type AthleteUpdateWithWhereUniqueWithoutManagerInput = {
    where: AthleteWhereUniqueInput
    data: XOR<AthleteUpdateWithoutManagerInput, AthleteUncheckedUpdateWithoutManagerInput>
  }

  export type AthleteUpdateManyWithWhereWithoutManagerInput = {
    where: AthleteScalarWhereInput
    data: XOR<AthleteUpdateManyMutationInput, AthleteUncheckedUpdateManyWithoutManagerInput>
  }

  export type AthleteScalarWhereInput = {
    AND?: AthleteScalarWhereInput | AthleteScalarWhereInput[]
    OR?: AthleteScalarWhereInput[]
    NOT?: AthleteScalarWhereInput | AthleteScalarWhereInput[]
    id?: UuidFilter<"Athlete"> | string
    manager_id?: UuidFilter<"Athlete"> | string
    full_name?: StringFilter<"Athlete"> | string
    gender?: EnumGenderFilter<"Athlete"> | $Enums.Gender
    age?: IntFilter<"Athlete"> | number
    student_id?: StringFilter<"Athlete"> | string
    institution?: StringFilter<"Athlete"> | string
    institution_address?: StringFilter<"Athlete"> | string
    city?: StringFilter<"Athlete"> | string
    province?: StringFilter<"Athlete"> | string
    postal_code?: StringFilter<"Athlete"> | string
    institution_type?: StringFilter<"Athlete"> | string
    status?: EnumAthleteStatusFilter<"Athlete"> | $Enums.AthleteStatus
    rejection_reason?: StringNullableFilter<"Athlete"> | string | null
    verified_by?: UuidNullableFilter<"Athlete"> | string | null
    verified_at?: DateTimeNullableFilter<"Athlete"> | Date | string | null
    created_at?: DateTimeFilter<"Athlete"> | Date | string
  }

  export type RegistrationUpsertWithWhereUniqueWithoutManagerInput = {
    where: RegistrationWhereUniqueInput
    update: XOR<RegistrationUpdateWithoutManagerInput, RegistrationUncheckedUpdateWithoutManagerInput>
    create: XOR<RegistrationCreateWithoutManagerInput, RegistrationUncheckedCreateWithoutManagerInput>
  }

  export type RegistrationUpdateWithWhereUniqueWithoutManagerInput = {
    where: RegistrationWhereUniqueInput
    data: XOR<RegistrationUpdateWithoutManagerInput, RegistrationUncheckedUpdateWithoutManagerInput>
  }

  export type RegistrationUpdateManyWithWhereWithoutManagerInput = {
    where: RegistrationScalarWhereInput
    data: XOR<RegistrationUpdateManyMutationInput, RegistrationUncheckedUpdateManyWithoutManagerInput>
  }

  export type RegistrationScalarWhereInput = {
    AND?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
    OR?: RegistrationScalarWhereInput[]
    NOT?: RegistrationScalarWhereInput | RegistrationScalarWhereInput[]
    id?: UuidFilter<"Registration"> | string
    athlete_id?: UuidFilter<"Registration"> | string
    category_id?: UuidFilter<"Registration"> | string
    manager_id?: UuidFilter<"Registration"> | string
    bib_number?: StringNullableFilter<"Registration"> | string | null
    status?: EnumRegistrationStatusFilter<"Registration"> | $Enums.RegistrationStatus
    fee_amount?: DecimalFilter<"Registration"> | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFilter<"Registration"> | Date | string
    seed_time?: StringFilter<"Registration"> | string
  }

  export type PaymentUpsertWithWhereUniqueWithoutManagerInput = {
    where: PaymentWhereUniqueInput
    update: XOR<PaymentUpdateWithoutManagerInput, PaymentUncheckedUpdateWithoutManagerInput>
    create: XOR<PaymentCreateWithoutManagerInput, PaymentUncheckedCreateWithoutManagerInput>
  }

  export type PaymentUpdateWithWhereUniqueWithoutManagerInput = {
    where: PaymentWhereUniqueInput
    data: XOR<PaymentUpdateWithoutManagerInput, PaymentUncheckedUpdateWithoutManagerInput>
  }

  export type PaymentUpdateManyWithWhereWithoutManagerInput = {
    where: PaymentScalarWhereInput
    data: XOR<PaymentUpdateManyMutationInput, PaymentUncheckedUpdateManyWithoutManagerInput>
  }

  export type PaymentScalarWhereInput = {
    AND?: PaymentScalarWhereInput | PaymentScalarWhereInput[]
    OR?: PaymentScalarWhereInput[]
    NOT?: PaymentScalarWhereInput | PaymentScalarWhereInput[]
    id?: UuidFilter<"Payment"> | string
    registration_id?: UuidFilter<"Payment"> | string
    manager_id?: UuidFilter<"Payment"> | string
    amount?: DecimalFilter<"Payment"> | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFilter<"Payment"> | string
    status?: EnumPaymentStatusFilter<"Payment"> | $Enums.PaymentStatus
    rejection_reason?: StringNullableFilter<"Payment"> | string | null
    verified_by?: UuidNullableFilter<"Payment"> | string | null
    verified_at?: DateTimeNullableFilter<"Payment"> | Date | string | null
    submitted_at?: DateTimeFilter<"Payment"> | Date | string
  }

  export type RaceHeatUpsertWithWhereUniqueWithoutAssigned_refereeInput = {
    where: RaceHeatWhereUniqueInput
    update: XOR<RaceHeatUpdateWithoutAssigned_refereeInput, RaceHeatUncheckedUpdateWithoutAssigned_refereeInput>
    create: XOR<RaceHeatCreateWithoutAssigned_refereeInput, RaceHeatUncheckedCreateWithoutAssigned_refereeInput>
  }

  export type RaceHeatUpdateWithWhereUniqueWithoutAssigned_refereeInput = {
    where: RaceHeatWhereUniqueInput
    data: XOR<RaceHeatUpdateWithoutAssigned_refereeInput, RaceHeatUncheckedUpdateWithoutAssigned_refereeInput>
  }

  export type RaceHeatUpdateManyWithWhereWithoutAssigned_refereeInput = {
    where: RaceHeatScalarWhereInput
    data: XOR<RaceHeatUpdateManyMutationInput, RaceHeatUncheckedUpdateManyWithoutAssigned_refereeInput>
  }

  export type RaceHeatScalarWhereInput = {
    AND?: RaceHeatScalarWhereInput | RaceHeatScalarWhereInput[]
    OR?: RaceHeatScalarWhereInput[]
    NOT?: RaceHeatScalarWhereInput | RaceHeatScalarWhereInput[]
    id?: UuidFilter<"RaceHeat"> | string
    category_id?: UuidFilter<"RaceHeat"> | string
    heat_number?: IntFilter<"RaceHeat"> | number
    assigned_referee_id?: UuidNullableFilter<"RaceHeat"> | string | null
    status?: EnumHeatStatusFilter<"RaceHeat"> | $Enums.HeatStatus
    scheduled_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    started_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
    finished_at?: DateTimeNullableFilter<"RaceHeat"> | Date | string | null
  }

  export type RaceResultUpsertWithWhereUniqueWithoutRecorderInput = {
    where: RaceResultWhereUniqueInput
    update: XOR<RaceResultUpdateWithoutRecorderInput, RaceResultUncheckedUpdateWithoutRecorderInput>
    create: XOR<RaceResultCreateWithoutRecorderInput, RaceResultUncheckedCreateWithoutRecorderInput>
  }

  export type RaceResultUpdateWithWhereUniqueWithoutRecorderInput = {
    where: RaceResultWhereUniqueInput
    data: XOR<RaceResultUpdateWithoutRecorderInput, RaceResultUncheckedUpdateWithoutRecorderInput>
  }

  export type RaceResultUpdateManyWithWhereWithoutRecorderInput = {
    where: RaceResultScalarWhereInput
    data: XOR<RaceResultUpdateManyMutationInput, RaceResultUncheckedUpdateManyWithoutRecorderInput>
  }

  export type RaceResultScalarWhereInput = {
    AND?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
    OR?: RaceResultScalarWhereInput[]
    NOT?: RaceResultScalarWhereInput | RaceResultScalarWhereInput[]
    id?: UuidFilter<"RaceResult"> | string
    heat_id?: UuidFilter<"RaceResult"> | string
    registration_id?: UuidFilter<"RaceResult"> | string
    lane_number?: IntFilter<"RaceResult"> | number
    finish_position?: IntNullableFilter<"RaceResult"> | number | null
    finish_time?: StringNullableFilter<"RaceResult"> | string | null
    is_disqualified?: BoolFilter<"RaceResult"> | boolean
    disqualification_reason?: StringNullableFilter<"RaceResult"> | string | null
    recorded_by?: UuidNullableFilter<"RaceResult"> | string | null
    recorded_at?: DateTimeFilter<"RaceResult"> | Date | string
  }

  export type NotificationUpsertWithWhereUniqueWithoutRecipientInput = {
    where: NotificationWhereUniqueInput
    update: XOR<NotificationUpdateWithoutRecipientInput, NotificationUncheckedUpdateWithoutRecipientInput>
    create: XOR<NotificationCreateWithoutRecipientInput, NotificationUncheckedCreateWithoutRecipientInput>
  }

  export type NotificationUpdateWithWhereUniqueWithoutRecipientInput = {
    where: NotificationWhereUniqueInput
    data: XOR<NotificationUpdateWithoutRecipientInput, NotificationUncheckedUpdateWithoutRecipientInput>
  }

  export type NotificationUpdateManyWithWhereWithoutRecipientInput = {
    where: NotificationScalarWhereInput
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutRecipientInput>
  }

  export type NotificationScalarWhereInput = {
    AND?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
    OR?: NotificationScalarWhereInput[]
    NOT?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
    id?: UuidFilter<"Notification"> | string
    recipient_id?: UuidFilter<"Notification"> | string
    sender_id?: UuidNullableFilter<"Notification"> | string | null
    title?: StringFilter<"Notification"> | string
    message?: StringFilter<"Notification"> | string
    type?: EnumNotifTypeFilter<"Notification"> | $Enums.NotifType
    related_entity_id?: UuidNullableFilter<"Notification"> | string | null
    is_read?: BoolFilter<"Notification"> | boolean
    sent_at?: DateTimeFilter<"Notification"> | Date | string
  }

  export type NotificationUpsertWithWhereUniqueWithoutSenderInput = {
    where: NotificationWhereUniqueInput
    update: XOR<NotificationUpdateWithoutSenderInput, NotificationUncheckedUpdateWithoutSenderInput>
    create: XOR<NotificationCreateWithoutSenderInput, NotificationUncheckedCreateWithoutSenderInput>
  }

  export type NotificationUpdateWithWhereUniqueWithoutSenderInput = {
    where: NotificationWhereUniqueInput
    data: XOR<NotificationUpdateWithoutSenderInput, NotificationUncheckedUpdateWithoutSenderInput>
  }

  export type NotificationUpdateManyWithWhereWithoutSenderInput = {
    where: NotificationScalarWhereInput
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutSenderInput>
  }

  export type AthleteUpsertWithWhereUniqueWithoutVerifierInput = {
    where: AthleteWhereUniqueInput
    update: XOR<AthleteUpdateWithoutVerifierInput, AthleteUncheckedUpdateWithoutVerifierInput>
    create: XOR<AthleteCreateWithoutVerifierInput, AthleteUncheckedCreateWithoutVerifierInput>
  }

  export type AthleteUpdateWithWhereUniqueWithoutVerifierInput = {
    where: AthleteWhereUniqueInput
    data: XOR<AthleteUpdateWithoutVerifierInput, AthleteUncheckedUpdateWithoutVerifierInput>
  }

  export type AthleteUpdateManyWithWhereWithoutVerifierInput = {
    where: AthleteScalarWhereInput
    data: XOR<AthleteUpdateManyMutationInput, AthleteUncheckedUpdateManyWithoutVerifierInput>
  }

  export type AthleteDocumentUpsertWithWhereUniqueWithoutVerifierInput = {
    where: AthleteDocumentWhereUniqueInput
    update: XOR<AthleteDocumentUpdateWithoutVerifierInput, AthleteDocumentUncheckedUpdateWithoutVerifierInput>
    create: XOR<AthleteDocumentCreateWithoutVerifierInput, AthleteDocumentUncheckedCreateWithoutVerifierInput>
  }

  export type AthleteDocumentUpdateWithWhereUniqueWithoutVerifierInput = {
    where: AthleteDocumentWhereUniqueInput
    data: XOR<AthleteDocumentUpdateWithoutVerifierInput, AthleteDocumentUncheckedUpdateWithoutVerifierInput>
  }

  export type AthleteDocumentUpdateManyWithWhereWithoutVerifierInput = {
    where: AthleteDocumentScalarWhereInput
    data: XOR<AthleteDocumentUpdateManyMutationInput, AthleteDocumentUncheckedUpdateManyWithoutVerifierInput>
  }

  export type AthleteDocumentScalarWhereInput = {
    AND?: AthleteDocumentScalarWhereInput | AthleteDocumentScalarWhereInput[]
    OR?: AthleteDocumentScalarWhereInput[]
    NOT?: AthleteDocumentScalarWhereInput | AthleteDocumentScalarWhereInput[]
    id?: UuidFilter<"AthleteDocument"> | string
    athlete_id?: UuidFilter<"AthleteDocument"> | string
    doc_type?: EnumDocTypeFilter<"AthleteDocument"> | $Enums.DocType
    file_path?: StringFilter<"AthleteDocument"> | string
    file_name?: StringFilter<"AthleteDocument"> | string
    status?: EnumDocStatusFilter<"AthleteDocument"> | $Enums.DocStatus
    rejection_reason?: StringNullableFilter<"AthleteDocument"> | string | null
    verified_by?: UuidNullableFilter<"AthleteDocument"> | string | null
    verified_at?: DateTimeNullableFilter<"AthleteDocument"> | Date | string | null
    uploaded_at?: DateTimeFilter<"AthleteDocument"> | Date | string
  }

  export type PaymentUpsertWithWhereUniqueWithoutVerifierInput = {
    where: PaymentWhereUniqueInput
    update: XOR<PaymentUpdateWithoutVerifierInput, PaymentUncheckedUpdateWithoutVerifierInput>
    create: XOR<PaymentCreateWithoutVerifierInput, PaymentUncheckedCreateWithoutVerifierInput>
  }

  export type PaymentUpdateWithWhereUniqueWithoutVerifierInput = {
    where: PaymentWhereUniqueInput
    data: XOR<PaymentUpdateWithoutVerifierInput, PaymentUncheckedUpdateWithoutVerifierInput>
  }

  export type PaymentUpdateManyWithWhereWithoutVerifierInput = {
    where: PaymentScalarWhereInput
    data: XOR<PaymentUpdateManyMutationInput, PaymentUncheckedUpdateManyWithoutVerifierInput>
  }

  export type EventBookUpsertWithWhereUniqueWithoutCuratorInput = {
    where: EventBookWhereUniqueInput
    update: XOR<EventBookUpdateWithoutCuratorInput, EventBookUncheckedUpdateWithoutCuratorInput>
    create: XOR<EventBookCreateWithoutCuratorInput, EventBookUncheckedCreateWithoutCuratorInput>
  }

  export type EventBookUpdateWithWhereUniqueWithoutCuratorInput = {
    where: EventBookWhereUniqueInput
    data: XOR<EventBookUpdateWithoutCuratorInput, EventBookUncheckedUpdateWithoutCuratorInput>
  }

  export type EventBookUpdateManyWithWhereWithoutCuratorInput = {
    where: EventBookScalarWhereInput
    data: XOR<EventBookUpdateManyMutationInput, EventBookUncheckedUpdateManyWithoutCuratorInput>
  }

  export type EventBookScalarWhereInput = {
    AND?: EventBookScalarWhereInput | EventBookScalarWhereInput[]
    OR?: EventBookScalarWhereInput[]
    NOT?: EventBookScalarWhereInput | EventBookScalarWhereInput[]
    id?: UuidFilter<"EventBook"> | string
    type?: EnumBookTypeFilter<"EventBook"> | $Enums.BookType
    category_id?: UuidFilter<"EventBook"> | string
    is_visible_to_manager?: BoolFilter<"EventBook"> | boolean
    is_curated?: BoolFilter<"EventBook"> | boolean
    exported_pdf_path?: StringNullableFilter<"EventBook"> | string | null
    curated_by?: UuidNullableFilter<"EventBook"> | string | null
    curated_at?: DateTimeNullableFilter<"EventBook"> | Date | string | null
    updated_at?: DateTimeFilter<"EventBook"> | Date | string
  }

  export type AthleteCreateWithoutDocumentsInput = {
    id?: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    manager: UserCreateNestedOneWithoutAthletesInput
    verifier?: UserCreateNestedOneWithoutVerified_athletesInput
    registrations?: RegistrationCreateNestedManyWithoutAthleteInput
  }

  export type AthleteUncheckedCreateWithoutDocumentsInput = {
    id?: string
    manager_id: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    registrations?: RegistrationUncheckedCreateNestedManyWithoutAthleteInput
  }

  export type AthleteCreateOrConnectWithoutDocumentsInput = {
    where: AthleteWhereUniqueInput
    create: XOR<AthleteCreateWithoutDocumentsInput, AthleteUncheckedCreateWithoutDocumentsInput>
  }

  export type UserCreateWithoutVerified_docsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutVerified_docsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutVerified_docsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutVerified_docsInput, UserUncheckedCreateWithoutVerified_docsInput>
  }

  export type AthleteUpsertWithoutDocumentsInput = {
    update: XOR<AthleteUpdateWithoutDocumentsInput, AthleteUncheckedUpdateWithoutDocumentsInput>
    create: XOR<AthleteCreateWithoutDocumentsInput, AthleteUncheckedCreateWithoutDocumentsInput>
    where?: AthleteWhereInput
  }

  export type AthleteUpdateToOneWithWhereWithoutDocumentsInput = {
    where?: AthleteWhereInput
    data: XOR<AthleteUpdateWithoutDocumentsInput, AthleteUncheckedUpdateWithoutDocumentsInput>
  }

  export type AthleteUpdateWithoutDocumentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    manager?: UserUpdateOneRequiredWithoutAthletesNestedInput
    verifier?: UserUpdateOneWithoutVerified_athletesNestedInput
    registrations?: RegistrationUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteUncheckedUpdateWithoutDocumentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registrations?: RegistrationUncheckedUpdateManyWithoutAthleteNestedInput
  }

  export type UserUpsertWithoutVerified_docsInput = {
    update: XOR<UserUpdateWithoutVerified_docsInput, UserUncheckedUpdateWithoutVerified_docsInput>
    create: XOR<UserCreateWithoutVerified_docsInput, UserUncheckedCreateWithoutVerified_docsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutVerified_docsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutVerified_docsInput, UserUncheckedUpdateWithoutVerified_docsInput>
  }

  export type UserUpdateWithoutVerified_docsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutVerified_docsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type RegistrationCreateWithoutCategoryInput = {
    id?: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    athlete: AthleteCreateNestedOneWithoutRegistrationsInput
    manager: UserCreateNestedOneWithoutRegistrationsInput
    payment?: PaymentCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationUncheckedCreateWithoutCategoryInput = {
    id?: string
    athlete_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    payment?: PaymentUncheckedCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultUncheckedCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationCreateOrConnectWithoutCategoryInput = {
    where: RegistrationWhereUniqueInput
    create: XOR<RegistrationCreateWithoutCategoryInput, RegistrationUncheckedCreateWithoutCategoryInput>
  }

  export type RegistrationCreateManyCategoryInputEnvelope = {
    data: RegistrationCreateManyCategoryInput | RegistrationCreateManyCategoryInput[]
    skipDuplicates?: boolean
  }

  export type RaceHeatCreateWithoutCategoryInput = {
    id?: string
    heat_number: number
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
    assigned_referee?: UserCreateNestedOneWithoutAssigned_heatsInput
    results?: RaceResultCreateNestedManyWithoutHeatInput
  }

  export type RaceHeatUncheckedCreateWithoutCategoryInput = {
    id?: string
    heat_number: number
    assigned_referee_id?: string | null
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
    results?: RaceResultUncheckedCreateNestedManyWithoutHeatInput
  }

  export type RaceHeatCreateOrConnectWithoutCategoryInput = {
    where: RaceHeatWhereUniqueInput
    create: XOR<RaceHeatCreateWithoutCategoryInput, RaceHeatUncheckedCreateWithoutCategoryInput>
  }

  export type RaceHeatCreateManyCategoryInputEnvelope = {
    data: RaceHeatCreateManyCategoryInput | RaceHeatCreateManyCategoryInput[]
    skipDuplicates?: boolean
  }

  export type EventBookCreateWithoutCategoryInput = {
    id?: string
    type: $Enums.BookType
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
    curator?: UserCreateNestedOneWithoutCurated_booksInput
  }

  export type EventBookUncheckedCreateWithoutCategoryInput = {
    id?: string
    type: $Enums.BookType
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_by?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
  }

  export type EventBookCreateOrConnectWithoutCategoryInput = {
    where: EventBookWhereUniqueInput
    create: XOR<EventBookCreateWithoutCategoryInput, EventBookUncheckedCreateWithoutCategoryInput>
  }

  export type EventBookCreateManyCategoryInputEnvelope = {
    data: EventBookCreateManyCategoryInput | EventBookCreateManyCategoryInput[]
    skipDuplicates?: boolean
  }

  export type RegistrationUpsertWithWhereUniqueWithoutCategoryInput = {
    where: RegistrationWhereUniqueInput
    update: XOR<RegistrationUpdateWithoutCategoryInput, RegistrationUncheckedUpdateWithoutCategoryInput>
    create: XOR<RegistrationCreateWithoutCategoryInput, RegistrationUncheckedCreateWithoutCategoryInput>
  }

  export type RegistrationUpdateWithWhereUniqueWithoutCategoryInput = {
    where: RegistrationWhereUniqueInput
    data: XOR<RegistrationUpdateWithoutCategoryInput, RegistrationUncheckedUpdateWithoutCategoryInput>
  }

  export type RegistrationUpdateManyWithWhereWithoutCategoryInput = {
    where: RegistrationScalarWhereInput
    data: XOR<RegistrationUpdateManyMutationInput, RegistrationUncheckedUpdateManyWithoutCategoryInput>
  }

  export type RaceHeatUpsertWithWhereUniqueWithoutCategoryInput = {
    where: RaceHeatWhereUniqueInput
    update: XOR<RaceHeatUpdateWithoutCategoryInput, RaceHeatUncheckedUpdateWithoutCategoryInput>
    create: XOR<RaceHeatCreateWithoutCategoryInput, RaceHeatUncheckedCreateWithoutCategoryInput>
  }

  export type RaceHeatUpdateWithWhereUniqueWithoutCategoryInput = {
    where: RaceHeatWhereUniqueInput
    data: XOR<RaceHeatUpdateWithoutCategoryInput, RaceHeatUncheckedUpdateWithoutCategoryInput>
  }

  export type RaceHeatUpdateManyWithWhereWithoutCategoryInput = {
    where: RaceHeatScalarWhereInput
    data: XOR<RaceHeatUpdateManyMutationInput, RaceHeatUncheckedUpdateManyWithoutCategoryInput>
  }

  export type EventBookUpsertWithWhereUniqueWithoutCategoryInput = {
    where: EventBookWhereUniqueInput
    update: XOR<EventBookUpdateWithoutCategoryInput, EventBookUncheckedUpdateWithoutCategoryInput>
    create: XOR<EventBookCreateWithoutCategoryInput, EventBookUncheckedCreateWithoutCategoryInput>
  }

  export type EventBookUpdateWithWhereUniqueWithoutCategoryInput = {
    where: EventBookWhereUniqueInput
    data: XOR<EventBookUpdateWithoutCategoryInput, EventBookUncheckedUpdateWithoutCategoryInput>
  }

  export type EventBookUpdateManyWithWhereWithoutCategoryInput = {
    where: EventBookScalarWhereInput
    data: XOR<EventBookUpdateManyMutationInput, EventBookUncheckedUpdateManyWithoutCategoryInput>
  }

  export type UserCreateWithoutAthletesInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutAthletesInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutAthletesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutAthletesInput, UserUncheckedCreateWithoutAthletesInput>
  }

  export type UserCreateWithoutVerified_athletesInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutVerified_athletesInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutVerified_athletesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutVerified_athletesInput, UserUncheckedCreateWithoutVerified_athletesInput>
  }

  export type AthleteDocumentCreateWithoutAthleteInput = {
    id?: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
    verifier?: UserCreateNestedOneWithoutVerified_docsInput
  }

  export type AthleteDocumentUncheckedCreateWithoutAthleteInput = {
    id?: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
  }

  export type AthleteDocumentCreateOrConnectWithoutAthleteInput = {
    where: AthleteDocumentWhereUniqueInput
    create: XOR<AthleteDocumentCreateWithoutAthleteInput, AthleteDocumentUncheckedCreateWithoutAthleteInput>
  }

  export type AthleteDocumentCreateManyAthleteInputEnvelope = {
    data: AthleteDocumentCreateManyAthleteInput | AthleteDocumentCreateManyAthleteInput[]
    skipDuplicates?: boolean
  }

  export type RegistrationCreateWithoutAthleteInput = {
    id?: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    category: SwimmingCategoryCreateNestedOneWithoutRegistrationsInput
    manager: UserCreateNestedOneWithoutRegistrationsInput
    payment?: PaymentCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationUncheckedCreateWithoutAthleteInput = {
    id?: string
    category_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    payment?: PaymentUncheckedCreateNestedOneWithoutRegistrationInput
    race_results?: RaceResultUncheckedCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationCreateOrConnectWithoutAthleteInput = {
    where: RegistrationWhereUniqueInput
    create: XOR<RegistrationCreateWithoutAthleteInput, RegistrationUncheckedCreateWithoutAthleteInput>
  }

  export type RegistrationCreateManyAthleteInputEnvelope = {
    data: RegistrationCreateManyAthleteInput | RegistrationCreateManyAthleteInput[]
    skipDuplicates?: boolean
  }

  export type UserUpsertWithoutAthletesInput = {
    update: XOR<UserUpdateWithoutAthletesInput, UserUncheckedUpdateWithoutAthletesInput>
    create: XOR<UserCreateWithoutAthletesInput, UserUncheckedCreateWithoutAthletesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutAthletesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutAthletesInput, UserUncheckedUpdateWithoutAthletesInput>
  }

  export type UserUpdateWithoutAthletesInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutAthletesInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type UserUpsertWithoutVerified_athletesInput = {
    update: XOR<UserUpdateWithoutVerified_athletesInput, UserUncheckedUpdateWithoutVerified_athletesInput>
    create: XOR<UserCreateWithoutVerified_athletesInput, UserUncheckedCreateWithoutVerified_athletesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutVerified_athletesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutVerified_athletesInput, UserUncheckedUpdateWithoutVerified_athletesInput>
  }

  export type UserUpdateWithoutVerified_athletesInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutVerified_athletesInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type AthleteDocumentUpsertWithWhereUniqueWithoutAthleteInput = {
    where: AthleteDocumentWhereUniqueInput
    update: XOR<AthleteDocumentUpdateWithoutAthleteInput, AthleteDocumentUncheckedUpdateWithoutAthleteInput>
    create: XOR<AthleteDocumentCreateWithoutAthleteInput, AthleteDocumentUncheckedCreateWithoutAthleteInput>
  }

  export type AthleteDocumentUpdateWithWhereUniqueWithoutAthleteInput = {
    where: AthleteDocumentWhereUniqueInput
    data: XOR<AthleteDocumentUpdateWithoutAthleteInput, AthleteDocumentUncheckedUpdateWithoutAthleteInput>
  }

  export type AthleteDocumentUpdateManyWithWhereWithoutAthleteInput = {
    where: AthleteDocumentScalarWhereInput
    data: XOR<AthleteDocumentUpdateManyMutationInput, AthleteDocumentUncheckedUpdateManyWithoutAthleteInput>
  }

  export type RegistrationUpsertWithWhereUniqueWithoutAthleteInput = {
    where: RegistrationWhereUniqueInput
    update: XOR<RegistrationUpdateWithoutAthleteInput, RegistrationUncheckedUpdateWithoutAthleteInput>
    create: XOR<RegistrationCreateWithoutAthleteInput, RegistrationUncheckedCreateWithoutAthleteInput>
  }

  export type RegistrationUpdateWithWhereUniqueWithoutAthleteInput = {
    where: RegistrationWhereUniqueInput
    data: XOR<RegistrationUpdateWithoutAthleteInput, RegistrationUncheckedUpdateWithoutAthleteInput>
  }

  export type RegistrationUpdateManyWithWhereWithoutAthleteInput = {
    where: RegistrationScalarWhereInput
    data: XOR<RegistrationUpdateManyMutationInput, RegistrationUncheckedUpdateManyWithoutAthleteInput>
  }

  export type AthleteCreateWithoutRegistrationsInput = {
    id?: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    manager: UserCreateNestedOneWithoutAthletesInput
    verifier?: UserCreateNestedOneWithoutVerified_athletesInput
    documents?: AthleteDocumentCreateNestedManyWithoutAthleteInput
  }

  export type AthleteUncheckedCreateWithoutRegistrationsInput = {
    id?: string
    manager_id: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
    documents?: AthleteDocumentUncheckedCreateNestedManyWithoutAthleteInput
  }

  export type AthleteCreateOrConnectWithoutRegistrationsInput = {
    where: AthleteWhereUniqueInput
    create: XOR<AthleteCreateWithoutRegistrationsInput, AthleteUncheckedCreateWithoutRegistrationsInput>
  }

  export type SwimmingCategoryCreateWithoutRegistrationsInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    race_heats?: RaceHeatCreateNestedManyWithoutCategoryInput
    event_books?: EventBookCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryUncheckedCreateWithoutRegistrationsInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    race_heats?: RaceHeatUncheckedCreateNestedManyWithoutCategoryInput
    event_books?: EventBookUncheckedCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryCreateOrConnectWithoutRegistrationsInput = {
    where: SwimmingCategoryWhereUniqueInput
    create: XOR<SwimmingCategoryCreateWithoutRegistrationsInput, SwimmingCategoryUncheckedCreateWithoutRegistrationsInput>
  }

  export type UserCreateWithoutRegistrationsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutRegistrationsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutRegistrationsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutRegistrationsInput, UserUncheckedCreateWithoutRegistrationsInput>
  }

  export type PaymentCreateWithoutRegistrationInput = {
    id?: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
    manager: UserCreateNestedOneWithoutPaymentsInput
    verifier?: UserCreateNestedOneWithoutVerified_paymentsInput
  }

  export type PaymentUncheckedCreateWithoutRegistrationInput = {
    id?: string
    manager_id: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
  }

  export type PaymentCreateOrConnectWithoutRegistrationInput = {
    where: PaymentWhereUniqueInput
    create: XOR<PaymentCreateWithoutRegistrationInput, PaymentUncheckedCreateWithoutRegistrationInput>
  }

  export type RaceResultCreateWithoutRegistrationInput = {
    id?: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_at?: Date | string
    heat: RaceHeatCreateNestedOneWithoutResultsInput
    recorder?: UserCreateNestedOneWithoutRecorded_resultsInput
  }

  export type RaceResultUncheckedCreateWithoutRegistrationInput = {
    id?: string
    heat_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_by?: string | null
    recorded_at?: Date | string
  }

  export type RaceResultCreateOrConnectWithoutRegistrationInput = {
    where: RaceResultWhereUniqueInput
    create: XOR<RaceResultCreateWithoutRegistrationInput, RaceResultUncheckedCreateWithoutRegistrationInput>
  }

  export type RaceResultCreateManyRegistrationInputEnvelope = {
    data: RaceResultCreateManyRegistrationInput | RaceResultCreateManyRegistrationInput[]
    skipDuplicates?: boolean
  }

  export type AthleteUpsertWithoutRegistrationsInput = {
    update: XOR<AthleteUpdateWithoutRegistrationsInput, AthleteUncheckedUpdateWithoutRegistrationsInput>
    create: XOR<AthleteCreateWithoutRegistrationsInput, AthleteUncheckedCreateWithoutRegistrationsInput>
    where?: AthleteWhereInput
  }

  export type AthleteUpdateToOneWithWhereWithoutRegistrationsInput = {
    where?: AthleteWhereInput
    data: XOR<AthleteUpdateWithoutRegistrationsInput, AthleteUncheckedUpdateWithoutRegistrationsInput>
  }

  export type AthleteUpdateWithoutRegistrationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    manager?: UserUpdateOneRequiredWithoutAthletesNestedInput
    verifier?: UserUpdateOneWithoutVerified_athletesNestedInput
    documents?: AthleteDocumentUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteUncheckedUpdateWithoutRegistrationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    documents?: AthleteDocumentUncheckedUpdateManyWithoutAthleteNestedInput
  }

  export type SwimmingCategoryUpsertWithoutRegistrationsInput = {
    update: XOR<SwimmingCategoryUpdateWithoutRegistrationsInput, SwimmingCategoryUncheckedUpdateWithoutRegistrationsInput>
    create: XOR<SwimmingCategoryCreateWithoutRegistrationsInput, SwimmingCategoryUncheckedCreateWithoutRegistrationsInput>
    where?: SwimmingCategoryWhereInput
  }

  export type SwimmingCategoryUpdateToOneWithWhereWithoutRegistrationsInput = {
    where?: SwimmingCategoryWhereInput
    data: XOR<SwimmingCategoryUpdateWithoutRegistrationsInput, SwimmingCategoryUncheckedUpdateWithoutRegistrationsInput>
  }

  export type SwimmingCategoryUpdateWithoutRegistrationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    race_heats?: RaceHeatUpdateManyWithoutCategoryNestedInput
    event_books?: EventBookUpdateManyWithoutCategoryNestedInput
  }

  export type SwimmingCategoryUncheckedUpdateWithoutRegistrationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    race_heats?: RaceHeatUncheckedUpdateManyWithoutCategoryNestedInput
    event_books?: EventBookUncheckedUpdateManyWithoutCategoryNestedInput
  }

  export type UserUpsertWithoutRegistrationsInput = {
    update: XOR<UserUpdateWithoutRegistrationsInput, UserUncheckedUpdateWithoutRegistrationsInput>
    create: XOR<UserCreateWithoutRegistrationsInput, UserUncheckedCreateWithoutRegistrationsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutRegistrationsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutRegistrationsInput, UserUncheckedUpdateWithoutRegistrationsInput>
  }

  export type UserUpdateWithoutRegistrationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutRegistrationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type PaymentUpsertWithoutRegistrationInput = {
    update: XOR<PaymentUpdateWithoutRegistrationInput, PaymentUncheckedUpdateWithoutRegistrationInput>
    create: XOR<PaymentCreateWithoutRegistrationInput, PaymentUncheckedCreateWithoutRegistrationInput>
    where?: PaymentWhereInput
  }

  export type PaymentUpdateToOneWithWhereWithoutRegistrationInput = {
    where?: PaymentWhereInput
    data: XOR<PaymentUpdateWithoutRegistrationInput, PaymentUncheckedUpdateWithoutRegistrationInput>
  }

  export type PaymentUpdateWithoutRegistrationInput = {
    id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
    manager?: UserUpdateOneRequiredWithoutPaymentsNestedInput
    verifier?: UserUpdateOneWithoutVerified_paymentsNestedInput
  }

  export type PaymentUncheckedUpdateWithoutRegistrationInput = {
    id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceResultUpsertWithWhereUniqueWithoutRegistrationInput = {
    where: RaceResultWhereUniqueInput
    update: XOR<RaceResultUpdateWithoutRegistrationInput, RaceResultUncheckedUpdateWithoutRegistrationInput>
    create: XOR<RaceResultCreateWithoutRegistrationInput, RaceResultUncheckedCreateWithoutRegistrationInput>
  }

  export type RaceResultUpdateWithWhereUniqueWithoutRegistrationInput = {
    where: RaceResultWhereUniqueInput
    data: XOR<RaceResultUpdateWithoutRegistrationInput, RaceResultUncheckedUpdateWithoutRegistrationInput>
  }

  export type RaceResultUpdateManyWithWhereWithoutRegistrationInput = {
    where: RaceResultScalarWhereInput
    data: XOR<RaceResultUpdateManyMutationInput, RaceResultUncheckedUpdateManyWithoutRegistrationInput>
  }

  export type RegistrationCreateWithoutPaymentInput = {
    id?: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    athlete: AthleteCreateNestedOneWithoutRegistrationsInput
    category: SwimmingCategoryCreateNestedOneWithoutRegistrationsInput
    manager: UserCreateNestedOneWithoutRegistrationsInput
    race_results?: RaceResultCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationUncheckedCreateWithoutPaymentInput = {
    id?: string
    athlete_id: string
    category_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    race_results?: RaceResultUncheckedCreateNestedManyWithoutRegistrationInput
  }

  export type RegistrationCreateOrConnectWithoutPaymentInput = {
    where: RegistrationWhereUniqueInput
    create: XOR<RegistrationCreateWithoutPaymentInput, RegistrationUncheckedCreateWithoutPaymentInput>
  }

  export type UserCreateWithoutPaymentsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutPaymentsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutPaymentsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutPaymentsInput, UserUncheckedCreateWithoutPaymentsInput>
  }

  export type UserCreateWithoutVerified_paymentsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutVerified_paymentsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutVerified_paymentsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutVerified_paymentsInput, UserUncheckedCreateWithoutVerified_paymentsInput>
  }

  export type RegistrationUpsertWithoutPaymentInput = {
    update: XOR<RegistrationUpdateWithoutPaymentInput, RegistrationUncheckedUpdateWithoutPaymentInput>
    create: XOR<RegistrationCreateWithoutPaymentInput, RegistrationUncheckedCreateWithoutPaymentInput>
    where?: RegistrationWhereInput
  }

  export type RegistrationUpdateToOneWithWhereWithoutPaymentInput = {
    where?: RegistrationWhereInput
    data: XOR<RegistrationUpdateWithoutPaymentInput, RegistrationUncheckedUpdateWithoutPaymentInput>
  }

  export type RegistrationUpdateWithoutPaymentInput = {
    id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    athlete?: AthleteUpdateOneRequiredWithoutRegistrationsNestedInput
    category?: SwimmingCategoryUpdateOneRequiredWithoutRegistrationsNestedInput
    manager?: UserUpdateOneRequiredWithoutRegistrationsNestedInput
    race_results?: RaceResultUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateWithoutPaymentInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    race_results?: RaceResultUncheckedUpdateManyWithoutRegistrationNestedInput
  }

  export type UserUpsertWithoutPaymentsInput = {
    update: XOR<UserUpdateWithoutPaymentsInput, UserUncheckedUpdateWithoutPaymentsInput>
    create: XOR<UserCreateWithoutPaymentsInput, UserUncheckedCreateWithoutPaymentsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutPaymentsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutPaymentsInput, UserUncheckedUpdateWithoutPaymentsInput>
  }

  export type UserUpdateWithoutPaymentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutPaymentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type UserUpsertWithoutVerified_paymentsInput = {
    update: XOR<UserUpdateWithoutVerified_paymentsInput, UserUncheckedUpdateWithoutVerified_paymentsInput>
    create: XOR<UserCreateWithoutVerified_paymentsInput, UserUncheckedCreateWithoutVerified_paymentsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutVerified_paymentsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutVerified_paymentsInput, UserUncheckedUpdateWithoutVerified_paymentsInput>
  }

  export type UserUpdateWithoutVerified_paymentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutVerified_paymentsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type SwimmingCategoryCreateWithoutRace_heatsInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    registrations?: RegistrationCreateNestedManyWithoutCategoryInput
    event_books?: EventBookCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryUncheckedCreateWithoutRace_heatsInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    registrations?: RegistrationUncheckedCreateNestedManyWithoutCategoryInput
    event_books?: EventBookUncheckedCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryCreateOrConnectWithoutRace_heatsInput = {
    where: SwimmingCategoryWhereUniqueInput
    create: XOR<SwimmingCategoryCreateWithoutRace_heatsInput, SwimmingCategoryUncheckedCreateWithoutRace_heatsInput>
  }

  export type UserCreateWithoutAssigned_heatsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutAssigned_heatsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutAssigned_heatsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutAssigned_heatsInput, UserUncheckedCreateWithoutAssigned_heatsInput>
  }

  export type RaceResultCreateWithoutHeatInput = {
    id?: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_at?: Date | string
    registration: RegistrationCreateNestedOneWithoutRace_resultsInput
    recorder?: UserCreateNestedOneWithoutRecorded_resultsInput
  }

  export type RaceResultUncheckedCreateWithoutHeatInput = {
    id?: string
    registration_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_by?: string | null
    recorded_at?: Date | string
  }

  export type RaceResultCreateOrConnectWithoutHeatInput = {
    where: RaceResultWhereUniqueInput
    create: XOR<RaceResultCreateWithoutHeatInput, RaceResultUncheckedCreateWithoutHeatInput>
  }

  export type RaceResultCreateManyHeatInputEnvelope = {
    data: RaceResultCreateManyHeatInput | RaceResultCreateManyHeatInput[]
    skipDuplicates?: boolean
  }

  export type SwimmingCategoryUpsertWithoutRace_heatsInput = {
    update: XOR<SwimmingCategoryUpdateWithoutRace_heatsInput, SwimmingCategoryUncheckedUpdateWithoutRace_heatsInput>
    create: XOR<SwimmingCategoryCreateWithoutRace_heatsInput, SwimmingCategoryUncheckedCreateWithoutRace_heatsInput>
    where?: SwimmingCategoryWhereInput
  }

  export type SwimmingCategoryUpdateToOneWithWhereWithoutRace_heatsInput = {
    where?: SwimmingCategoryWhereInput
    data: XOR<SwimmingCategoryUpdateWithoutRace_heatsInput, SwimmingCategoryUncheckedUpdateWithoutRace_heatsInput>
  }

  export type SwimmingCategoryUpdateWithoutRace_heatsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registrations?: RegistrationUpdateManyWithoutCategoryNestedInput
    event_books?: EventBookUpdateManyWithoutCategoryNestedInput
  }

  export type SwimmingCategoryUncheckedUpdateWithoutRace_heatsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registrations?: RegistrationUncheckedUpdateManyWithoutCategoryNestedInput
    event_books?: EventBookUncheckedUpdateManyWithoutCategoryNestedInput
  }

  export type UserUpsertWithoutAssigned_heatsInput = {
    update: XOR<UserUpdateWithoutAssigned_heatsInput, UserUncheckedUpdateWithoutAssigned_heatsInput>
    create: XOR<UserCreateWithoutAssigned_heatsInput, UserUncheckedCreateWithoutAssigned_heatsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutAssigned_heatsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutAssigned_heatsInput, UserUncheckedUpdateWithoutAssigned_heatsInput>
  }

  export type UserUpdateWithoutAssigned_heatsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutAssigned_heatsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type RaceResultUpsertWithWhereUniqueWithoutHeatInput = {
    where: RaceResultWhereUniqueInput
    update: XOR<RaceResultUpdateWithoutHeatInput, RaceResultUncheckedUpdateWithoutHeatInput>
    create: XOR<RaceResultCreateWithoutHeatInput, RaceResultUncheckedCreateWithoutHeatInput>
  }

  export type RaceResultUpdateWithWhereUniqueWithoutHeatInput = {
    where: RaceResultWhereUniqueInput
    data: XOR<RaceResultUpdateWithoutHeatInput, RaceResultUncheckedUpdateWithoutHeatInput>
  }

  export type RaceResultUpdateManyWithWhereWithoutHeatInput = {
    where: RaceResultScalarWhereInput
    data: XOR<RaceResultUpdateManyMutationInput, RaceResultUncheckedUpdateManyWithoutHeatInput>
  }

  export type RaceHeatCreateWithoutResultsInput = {
    id?: string
    heat_number: number
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
    category: SwimmingCategoryCreateNestedOneWithoutRace_heatsInput
    assigned_referee?: UserCreateNestedOneWithoutAssigned_heatsInput
  }

  export type RaceHeatUncheckedCreateWithoutResultsInput = {
    id?: string
    category_id: string
    heat_number: number
    assigned_referee_id?: string | null
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
  }

  export type RaceHeatCreateOrConnectWithoutResultsInput = {
    where: RaceHeatWhereUniqueInput
    create: XOR<RaceHeatCreateWithoutResultsInput, RaceHeatUncheckedCreateWithoutResultsInput>
  }

  export type RegistrationCreateWithoutRace_resultsInput = {
    id?: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    athlete: AthleteCreateNestedOneWithoutRegistrationsInput
    category: SwimmingCategoryCreateNestedOneWithoutRegistrationsInput
    manager: UserCreateNestedOneWithoutRegistrationsInput
    payment?: PaymentCreateNestedOneWithoutRegistrationInput
  }

  export type RegistrationUncheckedCreateWithoutRace_resultsInput = {
    id?: string
    athlete_id: string
    category_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
    payment?: PaymentUncheckedCreateNestedOneWithoutRegistrationInput
  }

  export type RegistrationCreateOrConnectWithoutRace_resultsInput = {
    where: RegistrationWhereUniqueInput
    create: XOR<RegistrationCreateWithoutRace_resultsInput, RegistrationUncheckedCreateWithoutRace_resultsInput>
  }

  export type UserCreateWithoutRecorded_resultsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutRecorded_resultsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutRecorded_resultsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutRecorded_resultsInput, UserUncheckedCreateWithoutRecorded_resultsInput>
  }

  export type RaceHeatUpsertWithoutResultsInput = {
    update: XOR<RaceHeatUpdateWithoutResultsInput, RaceHeatUncheckedUpdateWithoutResultsInput>
    create: XOR<RaceHeatCreateWithoutResultsInput, RaceHeatUncheckedCreateWithoutResultsInput>
    where?: RaceHeatWhereInput
  }

  export type RaceHeatUpdateToOneWithWhereWithoutResultsInput = {
    where?: RaceHeatWhereInput
    data: XOR<RaceHeatUpdateWithoutResultsInput, RaceHeatUncheckedUpdateWithoutResultsInput>
  }

  export type RaceHeatUpdateWithoutResultsInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    category?: SwimmingCategoryUpdateOneRequiredWithoutRace_heatsNestedInput
    assigned_referee?: UserUpdateOneWithoutAssigned_heatsNestedInput
  }

  export type RaceHeatUncheckedUpdateWithoutResultsInput = {
    id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    assigned_referee_id?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type RegistrationUpsertWithoutRace_resultsInput = {
    update: XOR<RegistrationUpdateWithoutRace_resultsInput, RegistrationUncheckedUpdateWithoutRace_resultsInput>
    create: XOR<RegistrationCreateWithoutRace_resultsInput, RegistrationUncheckedCreateWithoutRace_resultsInput>
    where?: RegistrationWhereInput
  }

  export type RegistrationUpdateToOneWithWhereWithoutRace_resultsInput = {
    where?: RegistrationWhereInput
    data: XOR<RegistrationUpdateWithoutRace_resultsInput, RegistrationUncheckedUpdateWithoutRace_resultsInput>
  }

  export type RegistrationUpdateWithoutRace_resultsInput = {
    id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    athlete?: AthleteUpdateOneRequiredWithoutRegistrationsNestedInput
    category?: SwimmingCategoryUpdateOneRequiredWithoutRegistrationsNestedInput
    manager?: UserUpdateOneRequiredWithoutRegistrationsNestedInput
    payment?: PaymentUpdateOneWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateWithoutRace_resultsInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    payment?: PaymentUncheckedUpdateOneWithoutRegistrationNestedInput
  }

  export type UserUpsertWithoutRecorded_resultsInput = {
    update: XOR<UserUpdateWithoutRecorded_resultsInput, UserUncheckedUpdateWithoutRecorded_resultsInput>
    create: XOR<UserCreateWithoutRecorded_resultsInput, UserUncheckedCreateWithoutRecorded_resultsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutRecorded_resultsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutRecorded_resultsInput, UserUncheckedUpdateWithoutRecorded_resultsInput>
  }

  export type UserUpdateWithoutRecorded_resultsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutRecorded_resultsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type UserCreateWithoutNotificationsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutNotificationsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutNotificationsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
  }

  export type UserCreateWithoutSent_notificationsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookCreateNestedManyWithoutCuratorInput
  }

  export type UserUncheckedCreateWithoutSent_notificationsInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
    curated_books?: EventBookUncheckedCreateNestedManyWithoutCuratorInput
  }

  export type UserCreateOrConnectWithoutSent_notificationsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutSent_notificationsInput, UserUncheckedCreateWithoutSent_notificationsInput>
  }

  export type UserUpsertWithoutNotificationsInput = {
    update: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutNotificationsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>
  }

  export type UserUpdateWithoutNotificationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutNotificationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type UserUpsertWithoutSent_notificationsInput = {
    update: XOR<UserUpdateWithoutSent_notificationsInput, UserUncheckedUpdateWithoutSent_notificationsInput>
    create: XOR<UserCreateWithoutSent_notificationsInput, UserUncheckedCreateWithoutSent_notificationsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutSent_notificationsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutSent_notificationsInput, UserUncheckedUpdateWithoutSent_notificationsInput>
  }

  export type UserUpdateWithoutSent_notificationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutSent_notificationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type SwimmingCategoryCreateWithoutEvent_booksInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    registrations?: RegistrationCreateNestedManyWithoutCategoryInput
    race_heats?: RaceHeatCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryUncheckedCreateWithoutEvent_booksInput = {
    id?: string
    name: string
    stroke: string
    distance_meters: number
    gender: $Enums.Gender
    registration_fee: Decimal | DecimalJsLike | number | string
    max_participants?: number | null
    result_visible?: boolean
    created_at?: Date | string
    registrations?: RegistrationUncheckedCreateNestedManyWithoutCategoryInput
    race_heats?: RaceHeatUncheckedCreateNestedManyWithoutCategoryInput
  }

  export type SwimmingCategoryCreateOrConnectWithoutEvent_booksInput = {
    where: SwimmingCategoryWhereUniqueInput
    create: XOR<SwimmingCategoryCreateWithoutEvent_booksInput, SwimmingCategoryUncheckedCreateWithoutEvent_booksInput>
  }

  export type UserCreateWithoutCurated_booksInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
    creator?: UserCreateNestedOneWithoutCreated_usersInput
    created_users?: UserCreateNestedManyWithoutCreatorInput
    athletes?: AthleteCreateNestedManyWithoutManagerInput
    registrations?: RegistrationCreateNestedManyWithoutManagerInput
    payments?: PaymentCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultCreateNestedManyWithoutRecorderInput
    notifications?: NotificationCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentCreateNestedManyWithoutVerifierInput
  }

  export type UserUncheckedCreateWithoutCurated_booksInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_by?: string | null
    created_at?: Date | string
    updated_at?: Date | string
    created_users?: UserUncheckedCreateNestedManyWithoutCreatorInput
    athletes?: AthleteUncheckedCreateNestedManyWithoutManagerInput
    registrations?: RegistrationUncheckedCreateNestedManyWithoutManagerInput
    payments?: PaymentUncheckedCreateNestedManyWithoutManagerInput
    assigned_heats?: RaceHeatUncheckedCreateNestedManyWithoutAssigned_refereeInput
    recorded_results?: RaceResultUncheckedCreateNestedManyWithoutRecorderInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutRecipientInput
    sent_notifications?: NotificationUncheckedCreateNestedManyWithoutSenderInput
    verified_athletes?: AthleteUncheckedCreateNestedManyWithoutVerifierInput
    verified_docs?: AthleteDocumentUncheckedCreateNestedManyWithoutVerifierInput
    verified_payments?: PaymentUncheckedCreateNestedManyWithoutVerifierInput
  }

  export type UserCreateOrConnectWithoutCurated_booksInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutCurated_booksInput, UserUncheckedCreateWithoutCurated_booksInput>
  }

  export type SwimmingCategoryUpsertWithoutEvent_booksInput = {
    update: XOR<SwimmingCategoryUpdateWithoutEvent_booksInput, SwimmingCategoryUncheckedUpdateWithoutEvent_booksInput>
    create: XOR<SwimmingCategoryCreateWithoutEvent_booksInput, SwimmingCategoryUncheckedCreateWithoutEvent_booksInput>
    where?: SwimmingCategoryWhereInput
  }

  export type SwimmingCategoryUpdateToOneWithWhereWithoutEvent_booksInput = {
    where?: SwimmingCategoryWhereInput
    data: XOR<SwimmingCategoryUpdateWithoutEvent_booksInput, SwimmingCategoryUncheckedUpdateWithoutEvent_booksInput>
  }

  export type SwimmingCategoryUpdateWithoutEvent_booksInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registrations?: RegistrationUpdateManyWithoutCategoryNestedInput
    race_heats?: RaceHeatUpdateManyWithoutCategoryNestedInput
  }

  export type SwimmingCategoryUncheckedUpdateWithoutEvent_booksInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    stroke?: StringFieldUpdateOperationsInput | string
    distance_meters?: IntFieldUpdateOperationsInput | number
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    registration_fee?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    max_participants?: NullableIntFieldUpdateOperationsInput | number | null
    result_visible?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registrations?: RegistrationUncheckedUpdateManyWithoutCategoryNestedInput
    race_heats?: RaceHeatUncheckedUpdateManyWithoutCategoryNestedInput
  }

  export type UserUpsertWithoutCurated_booksInput = {
    update: XOR<UserUpdateWithoutCurated_booksInput, UserUncheckedUpdateWithoutCurated_booksInput>
    create: XOR<UserCreateWithoutCurated_booksInput, UserUncheckedCreateWithoutCurated_booksInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutCurated_booksInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutCurated_booksInput, UserUncheckedUpdateWithoutCurated_booksInput>
  }

  export type UserUpdateWithoutCurated_booksInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    creator?: UserUpdateOneWithoutCreated_usersNestedInput
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
  }

  export type UserUncheckedUpdateWithoutCurated_booksInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_by?: NullableStringFieldUpdateOperationsInput | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
  }

  export type UserCreateManyCreatorInput = {
    id?: string
    name: string
    username?: string | null
    email: string
    password_hash: string
    role: $Enums.Role
    institution?: string | null
    is_active?: boolean
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type AthleteCreateManyManagerInput = {
    id?: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
  }

  export type RegistrationCreateManyManagerInput = {
    id?: string
    athlete_id: string
    category_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
  }

  export type PaymentCreateManyManagerInput = {
    id?: string
    registration_id: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
  }

  export type RaceHeatCreateManyAssigned_refereeInput = {
    id?: string
    category_id: string
    heat_number: number
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
  }

  export type RaceResultCreateManyRecorderInput = {
    id?: string
    heat_id: string
    registration_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_at?: Date | string
  }

  export type NotificationCreateManyRecipientInput = {
    id?: string
    sender_id?: string | null
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
  }

  export type NotificationCreateManySenderInput = {
    id?: string
    recipient_id: string
    title: string
    message: string
    type: $Enums.NotifType
    related_entity_id?: string | null
    is_read?: boolean
    sent_at?: Date | string
  }

  export type AthleteCreateManyVerifierInput = {
    id?: string
    manager_id: string
    full_name: string
    gender: $Enums.Gender
    age: number
    student_id: string
    institution: string
    institution_address: string
    city: string
    province: string
    postal_code: string
    institution_type?: string
    status?: $Enums.AthleteStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    created_at?: Date | string
  }

  export type AthleteDocumentCreateManyVerifierInput = {
    id?: string
    athlete_id: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
  }

  export type PaymentCreateManyVerifierInput = {
    id?: string
    registration_id: string
    manager_id: string
    amount: Decimal | DecimalJsLike | number | string
    screenshot_path: string
    status?: $Enums.PaymentStatus
    rejection_reason?: string | null
    verified_at?: Date | string | null
    submitted_at?: Date | string
  }

  export type EventBookCreateManyCuratorInput = {
    id?: string
    type: $Enums.BookType
    category_id: string
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
  }

  export type UserUpdateWithoutCreatorInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUpdateManyWithoutManagerNestedInput
    payments?: PaymentUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateWithoutCreatorInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_users?: UserUncheckedUpdateManyWithoutCreatorNestedInput
    athletes?: AthleteUncheckedUpdateManyWithoutManagerNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutManagerNestedInput
    payments?: PaymentUncheckedUpdateManyWithoutManagerNestedInput
    assigned_heats?: RaceHeatUncheckedUpdateManyWithoutAssigned_refereeNestedInput
    recorded_results?: RaceResultUncheckedUpdateManyWithoutRecorderNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutRecipientNestedInput
    sent_notifications?: NotificationUncheckedUpdateManyWithoutSenderNestedInput
    verified_athletes?: AthleteUncheckedUpdateManyWithoutVerifierNestedInput
    verified_docs?: AthleteDocumentUncheckedUpdateManyWithoutVerifierNestedInput
    verified_payments?: PaymentUncheckedUpdateManyWithoutVerifierNestedInput
    curated_books?: EventBookUncheckedUpdateManyWithoutCuratorNestedInput
  }

  export type UserUncheckedUpdateManyWithoutCreatorInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    username?: NullableStringFieldUpdateOperationsInput | string | null
    email?: StringFieldUpdateOperationsInput | string
    password_hash?: StringFieldUpdateOperationsInput | string
    role?: EnumRoleFieldUpdateOperationsInput | $Enums.Role
    institution?: NullableStringFieldUpdateOperationsInput | string | null
    is_active?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteUpdateWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    verifier?: UserUpdateOneWithoutVerified_athletesNestedInput
    documents?: AthleteDocumentUpdateManyWithoutAthleteNestedInput
    registrations?: RegistrationUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteUncheckedUpdateWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    documents?: AthleteDocumentUncheckedUpdateManyWithoutAthleteNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteUncheckedUpdateManyWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RegistrationUpdateWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    athlete?: AthleteUpdateOneRequiredWithoutRegistrationsNestedInput
    category?: SwimmingCategoryUpdateOneRequiredWithoutRegistrationsNestedInput
    payment?: PaymentUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    payment?: PaymentUncheckedUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUncheckedUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateManyWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
  }

  export type PaymentUpdateWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registration?: RegistrationUpdateOneRequiredWithoutPaymentNestedInput
    verifier?: UserUpdateOneWithoutVerified_paymentsNestedInput
  }

  export type PaymentUncheckedUpdateWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PaymentUncheckedUpdateManyWithoutManagerInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceHeatUpdateWithoutAssigned_refereeInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    category?: SwimmingCategoryUpdateOneRequiredWithoutRace_heatsNestedInput
    results?: RaceResultUpdateManyWithoutHeatNestedInput
  }

  export type RaceHeatUncheckedUpdateWithoutAssigned_refereeInput = {
    id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    results?: RaceResultUncheckedUpdateManyWithoutHeatNestedInput
  }

  export type RaceHeatUncheckedUpdateManyWithoutAssigned_refereeInput = {
    id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type RaceResultUpdateWithoutRecorderInput = {
    id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
    heat?: RaceHeatUpdateOneRequiredWithoutResultsNestedInput
    registration?: RegistrationUpdateOneRequiredWithoutRace_resultsNestedInput
  }

  export type RaceResultUncheckedUpdateWithoutRecorderInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceResultUncheckedUpdateManyWithoutRecorderInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUpdateWithoutRecipientInput = {
    id?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
    sender?: UserUpdateOneWithoutSent_notificationsNestedInput
  }

  export type NotificationUncheckedUpdateWithoutRecipientInput = {
    id?: StringFieldUpdateOperationsInput | string
    sender_id?: NullableStringFieldUpdateOperationsInput | string | null
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyWithoutRecipientInput = {
    id?: StringFieldUpdateOperationsInput | string
    sender_id?: NullableStringFieldUpdateOperationsInput | string | null
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUpdateWithoutSenderInput = {
    id?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
    recipient?: UserUpdateOneRequiredWithoutNotificationsNestedInput
  }

  export type NotificationUncheckedUpdateWithoutSenderInput = {
    id?: StringFieldUpdateOperationsInput | string
    recipient_id?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyWithoutSenderInput = {
    id?: StringFieldUpdateOperationsInput | string
    recipient_id?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    type?: EnumNotifTypeFieldUpdateOperationsInput | $Enums.NotifType
    related_entity_id?: NullableStringFieldUpdateOperationsInput | string | null
    is_read?: BoolFieldUpdateOperationsInput | boolean
    sent_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteUpdateWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    manager?: UserUpdateOneRequiredWithoutAthletesNestedInput
    documents?: AthleteDocumentUpdateManyWithoutAthleteNestedInput
    registrations?: RegistrationUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteUncheckedUpdateWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    documents?: AthleteDocumentUncheckedUpdateManyWithoutAthleteNestedInput
    registrations?: RegistrationUncheckedUpdateManyWithoutAthleteNestedInput
  }

  export type AthleteUncheckedUpdateManyWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    full_name?: StringFieldUpdateOperationsInput | string
    gender?: EnumGenderFieldUpdateOperationsInput | $Enums.Gender
    age?: IntFieldUpdateOperationsInput | number
    student_id?: StringFieldUpdateOperationsInput | string
    institution?: StringFieldUpdateOperationsInput | string
    institution_address?: StringFieldUpdateOperationsInput | string
    city?: StringFieldUpdateOperationsInput | string
    province?: StringFieldUpdateOperationsInput | string
    postal_code?: StringFieldUpdateOperationsInput | string
    institution_type?: StringFieldUpdateOperationsInput | string
    status?: EnumAthleteStatusFieldUpdateOperationsInput | $Enums.AthleteStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteDocumentUpdateWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
    athlete?: AthleteUpdateOneRequiredWithoutDocumentsNestedInput
  }

  export type AthleteDocumentUncheckedUpdateWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteDocumentUncheckedUpdateManyWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PaymentUpdateWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registration?: RegistrationUpdateOneRequiredWithoutPaymentNestedInput
    manager?: UserUpdateOneRequiredWithoutPaymentsNestedInput
  }

  export type PaymentUncheckedUpdateWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PaymentUncheckedUpdateManyWithoutVerifierInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    screenshot_path?: StringFieldUpdateOperationsInput | string
    status?: EnumPaymentStatusFieldUpdateOperationsInput | $Enums.PaymentStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    submitted_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventBookUpdateWithoutCuratorInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    category?: SwimmingCategoryUpdateOneRequiredWithoutEvent_booksNestedInput
  }

  export type EventBookUncheckedUpdateWithoutCuratorInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    category_id?: StringFieldUpdateOperationsInput | string
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventBookUncheckedUpdateManyWithoutCuratorInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    category_id?: StringFieldUpdateOperationsInput | string
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RegistrationCreateManyCategoryInput = {
    id?: string
    athlete_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
  }

  export type RaceHeatCreateManyCategoryInput = {
    id?: string
    heat_number: number
    assigned_referee_id?: string | null
    status?: $Enums.HeatStatus
    scheduled_at?: Date | string | null
    started_at?: Date | string | null
    finished_at?: Date | string | null
  }

  export type EventBookCreateManyCategoryInput = {
    id?: string
    type: $Enums.BookType
    is_visible_to_manager?: boolean
    is_curated?: boolean
    exported_pdf_path?: string | null
    curated_by?: string | null
    curated_at?: Date | string | null
    updated_at?: Date | string
  }

  export type RegistrationUpdateWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    athlete?: AthleteUpdateOneRequiredWithoutRegistrationsNestedInput
    manager?: UserUpdateOneRequiredWithoutRegistrationsNestedInput
    payment?: PaymentUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    payment?: PaymentUncheckedUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUncheckedUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateManyWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    athlete_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
  }

  export type RaceHeatUpdateWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    assigned_referee?: UserUpdateOneWithoutAssigned_heatsNestedInput
    results?: RaceResultUpdateManyWithoutHeatNestedInput
  }

  export type RaceHeatUncheckedUpdateWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    assigned_referee_id?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    results?: RaceResultUncheckedUpdateManyWithoutHeatNestedInput
  }

  export type RaceHeatUncheckedUpdateManyWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_number?: IntFieldUpdateOperationsInput | number
    assigned_referee_id?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumHeatStatusFieldUpdateOperationsInput | $Enums.HeatStatus
    scheduled_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    started_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    finished_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type EventBookUpdateWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    curator?: UserUpdateOneWithoutCurated_booksNestedInput
  }

  export type EventBookUncheckedUpdateWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_by?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventBookUncheckedUpdateManyWithoutCategoryInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: EnumBookTypeFieldUpdateOperationsInput | $Enums.BookType
    is_visible_to_manager?: BoolFieldUpdateOperationsInput | boolean
    is_curated?: BoolFieldUpdateOperationsInput | boolean
    exported_pdf_path?: NullableStringFieldUpdateOperationsInput | string | null
    curated_by?: NullableStringFieldUpdateOperationsInput | string | null
    curated_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteDocumentCreateManyAthleteInput = {
    id?: string
    doc_type: $Enums.DocType
    file_path: string
    file_name: string
    status?: $Enums.DocStatus
    rejection_reason?: string | null
    verified_by?: string | null
    verified_at?: Date | string | null
    uploaded_at?: Date | string
  }

  export type RegistrationCreateManyAthleteInput = {
    id?: string
    category_id: string
    manager_id: string
    bib_number?: string | null
    status?: $Enums.RegistrationStatus
    fee_amount: Decimal | DecimalJsLike | number | string
    registered_at?: Date | string
    seed_time?: string
  }

  export type AthleteDocumentUpdateWithoutAthleteInput = {
    id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
    verifier?: UserUpdateOneWithoutVerified_docsNestedInput
  }

  export type AthleteDocumentUncheckedUpdateWithoutAthleteInput = {
    id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AthleteDocumentUncheckedUpdateManyWithoutAthleteInput = {
    id?: StringFieldUpdateOperationsInput | string
    doc_type?: EnumDocTypeFieldUpdateOperationsInput | $Enums.DocType
    file_path?: StringFieldUpdateOperationsInput | string
    file_name?: StringFieldUpdateOperationsInput | string
    status?: EnumDocStatusFieldUpdateOperationsInput | $Enums.DocStatus
    rejection_reason?: NullableStringFieldUpdateOperationsInput | string | null
    verified_by?: NullableStringFieldUpdateOperationsInput | string | null
    verified_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    uploaded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RegistrationUpdateWithoutAthleteInput = {
    id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    category?: SwimmingCategoryUpdateOneRequiredWithoutRegistrationsNestedInput
    manager?: UserUpdateOneRequiredWithoutRegistrationsNestedInput
    payment?: PaymentUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateWithoutAthleteInput = {
    id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
    payment?: PaymentUncheckedUpdateOneWithoutRegistrationNestedInput
    race_results?: RaceResultUncheckedUpdateManyWithoutRegistrationNestedInput
  }

  export type RegistrationUncheckedUpdateManyWithoutAthleteInput = {
    id?: StringFieldUpdateOperationsInput | string
    category_id?: StringFieldUpdateOperationsInput | string
    manager_id?: StringFieldUpdateOperationsInput | string
    bib_number?: NullableStringFieldUpdateOperationsInput | string | null
    status?: EnumRegistrationStatusFieldUpdateOperationsInput | $Enums.RegistrationStatus
    fee_amount?: DecimalFieldUpdateOperationsInput | Decimal | DecimalJsLike | number | string
    registered_at?: DateTimeFieldUpdateOperationsInput | Date | string
    seed_time?: StringFieldUpdateOperationsInput | string
  }

  export type RaceResultCreateManyRegistrationInput = {
    id?: string
    heat_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_by?: string | null
    recorded_at?: Date | string
  }

  export type RaceResultUpdateWithoutRegistrationInput = {
    id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
    heat?: RaceHeatUpdateOneRequiredWithoutResultsNestedInput
    recorder?: UserUpdateOneWithoutRecorded_resultsNestedInput
  }

  export type RaceResultUncheckedUpdateWithoutRegistrationInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_by?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceResultUncheckedUpdateManyWithoutRegistrationInput = {
    id?: StringFieldUpdateOperationsInput | string
    heat_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_by?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceResultCreateManyHeatInput = {
    id?: string
    registration_id: string
    lane_number: number
    finish_position?: number | null
    finish_time?: string | null
    is_disqualified?: boolean
    disqualification_reason?: string | null
    recorded_by?: string | null
    recorded_at?: Date | string
  }

  export type RaceResultUpdateWithoutHeatInput = {
    id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
    registration?: RegistrationUpdateOneRequiredWithoutRace_resultsNestedInput
    recorder?: UserUpdateOneWithoutRecorded_resultsNestedInput
  }

  export type RaceResultUncheckedUpdateWithoutHeatInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_by?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RaceResultUncheckedUpdateManyWithoutHeatInput = {
    id?: StringFieldUpdateOperationsInput | string
    registration_id?: StringFieldUpdateOperationsInput | string
    lane_number?: IntFieldUpdateOperationsInput | number
    finish_position?: NullableIntFieldUpdateOperationsInput | number | null
    finish_time?: NullableStringFieldUpdateOperationsInput | string | null
    is_disqualified?: BoolFieldUpdateOperationsInput | boolean
    disqualification_reason?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_by?: NullableStringFieldUpdateOperationsInput | string | null
    recorded_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}