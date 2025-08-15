# 安全指南 Security Guidelines

## 🔐 环境变量管理

### ⚠️ 重要提醒
**绝对不要将API密钥、密码或其他敏感信息硬编码到源代码中！**

### 正确的做法
1. 所有敏感信息应通过环境变量传递
2. 使用 `.env.local` 文件存储本地开发环境的敏感信息
3. 确保 `.env*.local` 和 `.env` 文件在 `.gitignore` 中
4. 生产环境使用 Vercel 环境变量设置

### 必需的环境变量

#### 开发环境 (.env.local)
```bash
# FAL AI API密钥
FAL_KEY=your_fal_api_key_here

# 数据库连接
DATABASE_URL=file:./dev.db

# NextAuth配置
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here

# OAuth提供商（可选）
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

#### 生产环境
在 Vercel Dashboard 中设置这些环境变量，不要在代码中暴露真实值。

### 🚫 避免的做法
```javascript
// ❌ 错误 - 硬编码API密钥
const apiKey = ""

// ❌ 错误 - 在客户端代码中使用敏感信息
const clientComponent = () => {
  const apiKey = process.env.FAL_KEY // 这会在浏览器中暴露
}
```

### ✅ 正确的做法
```javascript
// ✅ 正确 - 在服务器端使用环境变量
const apiKey = process.env.FAL_KEY

// ✅ 正确 - 使用代理隐藏API密钥
fal.config({
  proxyUrl: "/api/fal/proxy", // 通过服务器代理
})
```

## 🛡️ 代码安全检查清单

### 提交前检查
- [ ] 没有硬编码的API密钥
- [ ] 没有密码或敏感信息
- [ ] `.env.local` 文件已被 .gitignore 忽略
- [ ] 所有敏感配置都使用环境变量
- [ ] 客户端代码不包含服务器端密钥

### 文件检查
- [ ] `INITIAL.md` - 不包含真实API密钥
- [ ] `docs/` 目录 - 仅包含示例值
- [ ] `src/` 代码 - 使用 `process.env.*`
- [ ] 测试文件 - 使用mock值或测试密钥

## 🔒 生产部署安全

### Vercel环境变量设置
1. 进入 Vercel Dashboard > 项目设置 > Environment Variables
2. 添加以下变量：
   ```
   FAL_KEY=your_production_fal_api_key
   DATABASE_URL=your_production_database_url
   NEXTAUTH_SECRET=your_production_nextauth_secret
   ```

### 安全最佳实践
- 定期轮换API密钥
- 使用不同的密钥用于开发和生产环境
- 监控API使用情况
- 启用速率限制
- 使用HTTPS

## 🚨 如果意外暴露了密钥

1. **立即行动**：
   - 在FAL平台撤销暴露的API密钥
   - 生成新的API密钥
   - 更新所有环境中的密钥

2. **清理代码**：
   - 从git历史中移除敏感信息
   - 清理构建缓存 (`rm -rf .next`)
   - 重新部署应用

3. **预防措施**：
   - 检查所有代码文件
   - 更新安全检查清单
   - 团队培训

## 📚 相关文档

- [Next.js 环境变量](https://nextjs.org/docs/basic-features/environment-variables)
- [Vercel 环境变量](https://vercel.com/docs/concepts/projects/environment-variables)
- [FAL AI 文档](https://docs.fal.ai/)
- [NextAuth.js 配置](https://next-auth.js.org/configuration/options)