import 'express-session';

// Даже с правильным Express-Request у request.session из коробки есть стандартные поля сессии,
//   но не твоё userId. Но типы об этом не знают
// → ошибка вроде: Property 'userId' does not exist on type 'Session & Partial<SessionData>'.
// .d.ts явно обозначает, что файл предназначен исключительно для деклараций и из него не нужно генерировать JavaScript.
//
//   Главное назначение .d.ts — сообщить компилятору информацию о типах, не вмешиваясь в исполнение программы.
// Теперь в любом файле TypeScript этого проекта можно использовать тип без импорта:
declare module 'express-session' {
  interface SessionData {
    userId?: number;
  }
}
