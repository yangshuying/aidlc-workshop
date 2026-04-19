#include <drogon/drogon.h>
#include "utils/Config.h"
#include "repositories/Database.h"
#include <iostream>

int main() {
    auto& config = Config::getInstance();
    config.load("config.json");

    // 初始化数据库
    auto& db = Database::getInstance();
    db.initialize(config.getDatabasePath());

    std::cout << "🚀 启动 " << config.getAppName() << std::endl;
    std::cout << "📊 调试模式: " << (config.isDebug() ? "true" : "false") << std::endl;
    std::cout << "🔐 使用模拟认证: " << (config.isMockAuth() ? "true" : "false") << std::endl;
    std::cout << "✅ 数据库初始化完成" << std::endl;

    // 配置 CORS
    auto& app = drogon::app();
    auto origins = config.getCorsOrigins();

    app.registerPreHandlingAdvice(
        [origins](const drogon::HttpRequestPtr &req,
                  drogon::FilterCallback &&fcb,
                  drogon::FilterChainCallback &&fccb) {
            // 处理 OPTIONS 预检请求
            if (req->method() == drogon::Options) {
                auto resp = drogon::HttpResponse::newHttpResponse();
                resp->addHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
                resp->addHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
                resp->addHeader("Access-Control-Allow-Credentials", "true");
                std::string origin = std::string(req->getHeader("Origin"));
                for (auto& o : origins) {
                    if (o == origin) {
                        resp->addHeader("Access-Control-Allow-Origin", origin);
                        break;
                    }
                }
                fcb(resp);
                return;
            }
            fccb();
        });

    app.registerPostHandlingAdvice(
        [origins](const drogon::HttpRequestPtr &req,
                  const drogon::HttpResponsePtr &resp) {
            std::string origin = std::string(req->getHeader("Origin"));
            for (auto& o : origins) {
                if (o == origin) {
                    resp->addHeader("Access-Control-Allow-Origin", origin);
                    break;
                }
            }
            resp->addHeader("Access-Control-Allow-Credentials", "true");
            resp->addHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
            resp->addHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        });

    // 启动服务器
    app.setLogLevel(trantor::Logger::kInfo);
    app.addListener(config.getHost(), config.getPort());
    std::cout << "🌐 服务器监听: http://" << config.getHost() << ":" << config.getPort() << std::endl;
    app.run();

    return 0;
}
