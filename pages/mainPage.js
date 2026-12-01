import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.profileMenu = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('text=Профиль и настройки'); 
  }
  async openLogin() {
    await this.loginButton.click();
  }
  async openProfile() {
    await this.profileMenu.click();
    await this.profileLink.click();
  }
}