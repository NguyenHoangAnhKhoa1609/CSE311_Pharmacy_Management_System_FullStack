using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using PMS_Project.Data;
using PMS_Project.Models;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace PMS_Project.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // 1. API ĐĂNG NHẬP (ĐÃ ĐỒNG BỘ TÊN CỘT DB)
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (request == null) return BadRequest("Dữ liệu yêu cầu không hợp lệ.");

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Username == request.Username);

            if (user == null || user.Password != request.Password)
            {
                return Unauthorized(new { message = "Tài khoản hoặc mật khẩu không chính xác." });
            }

            var jwtKey = _configuration["JwtSettings:SecretKey"] ?? "PMS_Pharmacy_Super_Secret_Security_Key_2026";
            var tokenHandler = new JwtSecurityTokenHandler();
            var keyBytes = Encoding.UTF8.GetBytes(jwtKey);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                    new Claim(ClaimTypes.Name, user.Username),
                    new Claim(ClaimTypes.Role, user.Role ?? "CUSTOMER")
                }),
                Expires = DateTime.UtcNow.AddDays(7),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(keyBytes), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            var tokenString = tokenHandler.WriteToken(token);

            var log = new ActivityLog
            {
                AdminId = user.Id,
                AdminName = user.FullName ?? user.Username,
                ActionType = "LOGIN",
                Description = $"Đăng nhập hệ thống thành công",
                IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown",
                CreatedDate = DateTime.Now
            };
            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                token = tokenString,
                id = user.Id,
                username = user.Username,
                fullName = user.FullName ?? user.Username,
                role = user.Role ?? "CUSTOMER"
            });
        }

        // 2. API ĐĂNG KÝ (BỔ SUNG MỚI - GIẢI QUYẾT LỖI 404)
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (request == null) return BadRequest("Dữ liệu không hợp lệ.");

            // Kiểm tra trùng lặp tài khoản trong hệ thống
            var isUsernameExists = await _context.Users.AnyAsync(u => u.Username == request.Username);
            if (isUsernameExists)
            {
                return BadRequest(new { message = "Tên tài khoản này đã tồn tại trên hệ thống." });
            }

            if (!string.IsNullOrEmpty(request.Email))
            {
                var isEmailExists = await _context.Users.AnyAsync(u => u.Email == request.Email);
                if (isEmailExists)
                {
                    return BadRequest(new { message = "Địa chỉ email này đã được sử dụng." });
                }
            }

            // Tạo thực thể người dùng mới bám sát cấu trúc bảng chữ thường
            var newUser = new User
            {
                Username = request.Username,
                Password = request.Password, // Lưu chuỗi trần trực tiếp đồng bộ với db mẫu
                FullName = request.FullName,
                Email = request.Email,
                Role = string.IsNullOrEmpty(request.Role) ? "CUSTOMER" : request.Role.ToUpper(),
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(newUser);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đăng ký tài khoản thành công!" });
        }

        // 3. API ĐỔI MẬT KHẨU
        [HttpPost("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            if (request == null) return BadRequest("Dữ liệu không hợp lệ.");

            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "Phiên làm việc không hợp lệ hoặc đã hết hạn." });
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return NotFound(new { message = "Không tìm thấy thông tin người dùng." });
            }

            if (user.Password != request.OldPassword)
            {
                return BadRequest(new { message = "Mật khẩu cũ không chính xác." });
            }

            user.Password = request.NewPassword;
            _context.Users.Update(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Thay đổi mật khẩu thành công!" });
        }
        // ── Forgot Password ──────────────────────────────────────────
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
        {
            if (string.IsNullOrEmpty(request.Email))
                return BadRequest(new { message = "Vui lòng nhập email." });

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == request.Email);

            // Luôn trả về OK để tránh lộ thông tin email có tồn tại không
            if (user == null)
                return Ok(new { message = "Nếu email tồn tại, link reset sẽ được gửi." });

            // Tạo reset token (JWT ngắn hạn 15 phút)
            var secret = _configuration["JwtSettings:ResetPasswordSecret"]!;
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                claims: new[] {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim("purpose", "reset-password")
                },
                expires: DateTime.UtcNow.AddMinutes(15),
                signingCredentials: creds
            );

            var tokenString = new JwtSecurityTokenHandler().WriteToken(token);
            var resetLink = $"http://localhost:3000/auth/reset-password?token={tokenString}";

            // Gửi email
            try
            {
                var emailConfig = _configuration.GetSection("Email");
                var message = new MimeKit.MimeMessage();
                message.From.Add(new MimeKit.MailboxAddress(
                    emailConfig["SenderName"], emailConfig["SenderEmail"]));
                message.To.Add(new MimeKit.MailboxAddress(user.FullName ?? user.Username, user.Email));
                message.Subject = "🔐 Đặt lại mật khẩu - Nhà thuốc PMS";
                message.Body = new MimeKit.TextPart("html")
                {
                    Text = $@"
            <div style='font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:32px;'>
                <h2 style='color:#1d4ed8;'>Nhà thuốc PMS</h2>
                <p>Xin chào <strong>{user.FullName ?? user.Username}</strong>,</p>
                <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
                <p>Click vào nút bên dưới để đặt lại mật khẩu. Link có hiệu lực trong <strong>15 phút</strong>.</p>
                <div style='text-align:center;margin:32px 0;'>
                    <a href='{resetLink}'
                       style='background:#1d4ed8;color:white;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:bold;font-size:14px;'>
                        Đặt lại mật khẩu
                    </a>
                </div>
                <p style='color:#9ca3af;font-size:12px;'>Nếu bạn không yêu cầu điều này, hãy bỏ qua email này.</p>
                <hr style='border:none;border-top:1px solid #e5e7eb;margin:24px 0;'/>
                <p style='color:#9ca3af;font-size:11px;text-align:center;'>© 2026 Nhà thuốc PMS</p>
            </div>"
                };

                using var smtp = new MailKit.Net.Smtp.SmtpClient();
                await smtp.ConnectAsync(emailConfig["SmtpHost"], int.Parse(emailConfig["SmtpPort"]!),
                    MailKit.Security.SecureSocketOptions.StartTls);
                await smtp.AuthenticateAsync(emailConfig["SenderEmail"], emailConfig["AppPassword"]);
                await smtp.SendAsync(message);
                await smtp.DisconnectAsync(true);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[EMAIL ERROR] {ex.Message}");
                return StatusCode(500, new { message = "Lỗi gửi email. Vui lòng thử lại." });
            }

            return Ok(new { message = "Link đặt lại mật khẩu đã được gửi về email của bạn." });
        }

        // ── Reset Password ────────────────────────────────────────────
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            if (string.IsNullOrEmpty(request.Token) || string.IsNullOrEmpty(request.NewPassword))
                return BadRequest(new { message = "Dữ liệu không hợp lệ." });

            if (request.NewPassword.Length < 6)
                return BadRequest(new { message = "Mật khẩu mới phải có ít nhất 6 ký tự." });

            try
            {
                var secret = _configuration["JwtSettings:ResetPasswordSecret"]!;
                var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));

                var handler = new JwtSecurityTokenHandler();
                var principal = handler.ValidateToken(request.Token, new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = key,
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ClockSkew = TimeSpan.Zero
                }, out _);

                // Kiểm tra đúng purpose
                var purpose = principal.FindFirst("purpose")?.Value;
                if (purpose != "reset-password")
                    return BadRequest(new { message = "Token không hợp lệ." });

                var userId = int.Parse(principal.FindFirst(ClaimTypes.NameIdentifier)!.Value);
                var user = await _context.Users.FindAsync(userId);
                if (user == null) return NotFound(new { message = "Không tìm thấy người dùng." });

                user.Password = request.NewPassword;
                _context.Users.Update(user);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Đặt lại mật khẩu thành công!" });
            }
            catch (SecurityTokenExpiredException)
            {
                return BadRequest(new { message = "Link đã hết hạn. Vui lòng yêu cầu link mới." });
            }
            catch (Exception)
            {
                return BadRequest(new { message = "Token không hợp lệ hoặc đã hết hạn." });
            }
        }

    }

    public class LoginRequest
    {
        public string Username { get; set; } = null!;
        public string Password { get; set; } = null!;
    }

    // BỔ SUNG: DTO nhận dữ liệu đăng ký đồng bộ với Next.js
    public class RegisterRequest
    {
        public string Username { get; set; } = null!;
        public string Password { get; set; } = null!;
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }  // Bổ sung nếu form đăng ký có dùng
        public string? Address { get; set; } // Bổ sung nếu form đăng ký có dùng
        public string? Role { get; set; }
    }

    public class ChangePasswordRequest
    {
        public string OldPassword { get; set; } = null!;
        public string NewPassword { get; set; } = null!;
    }
    public class ForgotPasswordRequest
    {
        public string Email { get; set; } = null!;
    }

    public class ResetPasswordRequest
    {
        public string Token { get; set; } = null!;
        public string NewPassword { get; set; } = null!;
    }

}