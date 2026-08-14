export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_]{3,20}$/i.test(username.trim());
}

export function firebaseErrorToMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/email-already-in-use":
      return "Бул email менен аккаунт мурунтан эле бар.";
    case "auth/invalid-email":
      return "Email туура эмес форматта.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
      return "Email же сырсөз туура эмес.";
    case "auth/user-not-found":
      return "Мындай колдонуучу табылган жок.";
    case "auth/weak-password":
      return "Сырсөз кеминде 6 белгиден турушу керек.";
    case "auth/too-many-requests":
      return "Аракеттер өтө көп. Бир азга күтүп, кайра аракет кылыңыз.";
    case "auth/popup-closed-by-user":
      return "Google терезеси жабылды. Кайра аракет кылыңыз.";
    default:
      return "Ката кетти. Кайра аракет кылыңыз.";
  }
}
