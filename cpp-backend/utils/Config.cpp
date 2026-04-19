#include "utils/Config.h"
#include <fstream>
#include <sstream>
#include <stdexcept>

Config& Config::getInstance() {
    static Config instance;
    return instance;
}

void Config::load(const std::string& path) {
    std::ifstream file(path);
    if (!file.is_open()) {
        throw std::runtime_error("无法打开配置文件: " + path);
    }
    std::stringstream ss;
    ss << file.rdbuf();
    std::string content = ss.str();

    doc_.Parse(content.c_str());
    if (doc_.HasParseError()) {
        throw std::runtime_error("配置文件 JSON 解析错误");
    }
    loaded_ = true;
}

std::string Config::getAppName() const { return doc_["app_name"].GetString(); }
bool Config::isDebug() const { return doc_["debug"].GetBool(); }
std::string Config::getVersion() const { return doc_["version"].GetString(); }
std::string Config::getHost() const { return doc_["server"]["host"].GetString(); }
int Config::getPort() const { return doc_["server"]["port"].GetInt(); }
std::string Config::getDatabasePath() const { return doc_["database"]["path"].GetString(); }
std::string Config::getJwtSecret() const { return doc_["jwt"]["secret_key"].GetString(); }
int Config::getJwtExpireMinutes() const { return doc_["jwt"]["expire_minutes"].GetInt(); }
bool Config::isMockAuth() const { return doc_["mock_auth"].GetBool(); }

std::vector<std::string> Config::getCorsOrigins() const {
    std::vector<std::string> origins;
    const auto& arr = doc_["cors"]["origins"];
    for (auto& v : arr.GetArray()) {
        origins.push_back(v.GetString());
    }
    return origins;
}
