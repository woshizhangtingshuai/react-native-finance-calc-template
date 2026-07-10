/**
 * App Store Connect API 共享配置
 * 所有脚本统一从这里读取，改一次全生效
 *
 * 安全说明：
 * - KEY_ID 和 ISSUER_ID 是公钥标识符，不是秘密
 * - 真正的密钥是 .p8 私钥文件，存储在项目外部
 * - .p8 文件不会被提交到 git（已在 .gitignore 中）
 */

// App 标识
export const ASC_APP_ID = '6783791738';

// API Key 配置（公钥标识符，非秘密）
export const ASC_KEY_ID = 'J867ZM7U79';
export const ASC_KEY_ISSUER_ID = '0ce760cf-3b74-4bf2-9354-0db7e617ebae';

// .p8 私钥文件路径（真正的密钥，存储在项目外部）
export const ASC_KEY_PATH = 'C:\\Users\\张廷帅\\Desktop\\AuthKey_J867ZM7U79.p8';
