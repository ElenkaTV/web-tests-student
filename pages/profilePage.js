import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.emailField = page.locator('span:has-text("Email:") + span');
  }
}