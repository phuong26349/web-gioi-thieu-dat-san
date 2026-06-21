import { test, expect } from '@playwright/test';
import path from 'path';

const SHOTS = path.join(process.cwd(), '..', 'screenshots');

async function shot(page, name) {
  const file = path.join(SHOTS, name + '.png');
  await page.screenshot({ path: file, fullPage: false });
  console.log('   📸 ' + file);
}

test.describe('Đặc sản Ninh Thuận - E2E', () => {

  test('01 - Trang chủ hiển thị đúng', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Hương vị Ninh Thuận/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Đặc sản nổi bật' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Địa danh nổi tiếng' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await shot(page, '01-trang-chu');
  });

  test('02 - Danh sách đặc sản', async ({ page }) => {
    await page.goto('/dac-san');
    await expect(page.getByRole('heading', { name: 'Danh sách đặc sản' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Nho xanh Ninh Thuận').first()).toBeVisible();
    await shot(page, '02-danh-sach-dac-san');
  });

  test('03 - Tìm kiếm đặc sản', async ({ page }) => {
    await page.goto('/dac-san');
    await page.fill('input[placeholder*="Tìm tên"]', 'nho');
    await page.click('button:has-text("Tìm kiếm")');
    await page.waitForLoadState('networkidle');
    await shot(page, '03-tim-kiem-nho');
  });

  test('04 - Chi tiết đặc sản', async ({ page }) => {
    await page.goto('/dac-san/1');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: /Nho xanh/ })).toBeVisible();
    await expect(page.getByText('Cửa hàng bán đặc sản này')).toBeVisible();
    await expect(page.getByText('Bình luận (')).toBeVisible();
    await shot(page, '04-chi-tiet-san-pham');
  });

  test('05 - Danh sách địa danh', async ({ page }) => {
    await page.goto('/dia-danh');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Địa danh Ninh Thuận' })).toBeVisible();
    await expect(page.getByText('Tháp Po Klong Garai').first()).toBeVisible();
    await expect(page.getByText('Vịnh Vĩnh Hy').first()).toBeVisible();
    await shot(page, '05-dia-danh');
  });

  test('06 - Chi tiết địa danh', async ({ page }) => {
    await page.goto('/dia-danh/2');
    await page.waitForLoadState('networkidle');
    await expect(page.getByText('Vịnh Vĩnh Hy').first()).toBeVisible();
    await shot(page, '06-chi-tiet-dia-danh');
  });

  test('07 - Danh sách cửa hàng', async ({ page }) => {
    await page.goto('/cua-hang');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Hệ thống cửa hàng' })).toBeVisible();
    await expect(page.getByText('Vườn nho Ba Mọi').first()).toBeVisible();
    await shot(page, '07-cua-hang');
  });

  test('08 - Trang đăng nhập', async ({ page }) => {
    await page.goto('/dang-nhap');
    await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();
    await expect(page.getByText('admin@nt.vn / admin123')).toBeVisible();
    await shot(page, '08-dang-nhap');
  });

  test('09 - Trang đăng ký', async ({ page }) => {
    await page.goto('/dang-ky');
    await expect(page.getByRole('heading', { name: 'Đăng ký tài khoản' })).toBeVisible();
    await shot(page, '09-dang-ky');
  });

  test('10 - User login + check-in + bình luận', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.fill('input[type=email]', 'user@nt.vn');
    await page.fill('input[type=password]', 'user123');
    await page.click('button:has-text("Đăng nhập")');
    await page.waitForURL('**/');

    await page.goto('/cua-hang/1');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Vườn nho Ba Mọi' })).toBeVisible();
    await shot(page, '10a-store-detail-user');

    await page.click('button:has-text("Demo")');
    await page.waitForTimeout(2000);
    await shot(page, '10b-after-checkin');

    await page.goto('/dac-san/1');
    await page.waitForLoadState('networkidle');
    await page.fill('textarea', 'Thử nho tại vườn, ngon tuyệt vời, đáng đồng tiền!');
    await page.click('button:has-text("Đăng bình luận")');
    await page.waitForTimeout(1500);
    await shot(page, '10c-binh-luan-thanh-cong');
  });

  test('11 - Lưu yêu thích', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.fill('input[type=email]', 'user@nt.vn');
    await page.fill('input[type=password]', 'user123');
    await page.click('button:has-text("Đăng nhập")');
    await page.waitForLoadState('networkidle');

    await page.goto('/dac-san/2');
    await page.waitForLoadState('networkidle');
    const favBtn = page.locator('button').filter({ hasText: /yêu thích/i }).first();
    await favBtn.click();
    await page.waitForTimeout(800);

    await page.goto('/yeu-thich');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Sản phẩm yêu thích' })).toBeVisible();
    await shot(page, '11-yeu-thich');
  });

  test('12 - Tài khoản cá nhân', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.fill('input[type=email]', 'user@nt.vn');
    await page.fill('input[type=password]', 'user123');
    await page.click('button:has-text("Đăng nhập")');
    await page.waitForLoadState('networkidle');
    await page.goto('/tai-khoan');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Tài khoản cá nhân' })).toBeVisible();
    await shot(page, '12-tai-khoan');
  });

  test('13 - Owner đăng sản phẩm', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.fill('input[type=email]', 'owner@nt.vn');
    await page.fill('input[type=password]', 'owner123');
    await page.click('button:has-text("Đăng nhập")');
    await page.waitForURL('**/owner');
    await page.waitForLoadState('networkidle');
    await shot(page, '13a-owner-products');

    await page.click('a:has-text("Đăng sản phẩm")');
    await page.waitForLoadState('networkidle');
    await shot(page, '13b-owner-add-product');

    await page.click('a:has-text("Cửa hàng của tôi")');
    await page.waitForLoadState('networkidle');
    await shot(page, '13c-owner-stores');
  });

  test('14 - Admin dashboard', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.fill('input[type=email]', 'admin@nt.vn');
    await page.fill('input[type=password]', 'admin123');
    await page.click('button:has-text("Đăng nhập")');
    await page.waitForURL('**/admin');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Thống kê tổng quan' })).toBeVisible();
    await shot(page, '14a-admin-stats');

    await page.click('button:has(svg.lucide-chevron-down)');
    await page.waitForTimeout(400);
    await shot(page, '14d-admin-user-dropdown');
    await page.keyboard.press('Escape');

    await page.click('a:has-text("Người dùng")');
    await page.waitForLoadState('networkidle');
    await shot(page, '14b-admin-users');

    await page.click('a:has-text("Duyệt sản phẩm")');
    await page.waitForLoadState('networkidle');
    await shot(page, '14c-admin-pending');
  });

  test('15 - Check-in từ xa bị từ chối', async ({ page }) => {
    await page.goto('/dang-nhap');
    await page.fill('input[type=email]', 'user@nt.vn');
    await page.fill('input[type=password]', 'user123');
    await page.click('button:has-text("Đăng nhập")');
    await page.waitForLoadState('networkidle');

    await page.goto('/cua-hang/3');
    await page.waitForLoadState('networkidle');
    await page.click('button:has-text("Check-in bằng GPS")');
    await page.waitForTimeout(2500);
    await shot(page, '15-checkin-tu-xa-bi-tu-choi');
  });
});
