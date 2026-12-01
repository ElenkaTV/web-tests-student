import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.submitButton = page.locator('[data-marker="login-submit-button"]');
    this.emailError = page.locator('[data-marker="email-error"]');
    this.passwordError = page.locator('[data-marker="password-error"]');
  }
  async submit() {
    await this.submitButton.click();
  }
}