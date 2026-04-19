#include "controllers/SystemController.h"
#include "utils/Config.h"
#include "utils/JsonHelper.h"

void SystemController::apiRoot(const drogon::HttpRequestPtr &req,
                                std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto& config = Config::getInstance();
    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    data.AddMember("message", rapidjson::Value(("欢迎使用 " + config.getAppName() + " API").c_str(), a), a);
    data.AddMember("version", rapidjson::Value(config.getVersion().c_str(), a), a);
    data.AddMember("docs_url", config.isDebug() ? rapidjson::Value("/docs", a) : rapidjson::Value("文档已禁用", a), a);
    data.AddMember("status", "运行中", a);
    callback(JsonHelper::successResponseWithData(data));
}

void SystemController::healthCheck(const drogon::HttpRequestPtr &req,
                                    std::function<void(const drogon::HttpResponsePtr &)> &&callback) {
    auto& config = Config::getInstance();
    rapidjson::Document data(rapidjson::kObjectType);
    auto& a = data.GetAllocator();
    data.AddMember("status", "healthy", a);
    data.AddMember("version", rapidjson::Value(config.getVersion().c_str(), a), a);
    callback(JsonHelper::successResponseWithData(data));
}
