#pragma once
#include <string>
#include <vector>
#include <rapidjson/document.h>

class Config {
public:
    static Config& getInstance();
    void load(const std::string& path);

    std::string getAppName() const;
    bool isDebug() const;
    std::string getVersion() const;
    std::string getHost() const;
    int getPort() const;
    std::string getDatabasePath() const;
    std::string getJwtSecret() const;
    int getJwtExpireMinutes() const;
    std::vector<std::string> getCorsOrigins() const;
    bool isMockAuth() const;

private:
    Config() = default;
    rapidjson::Document doc_;
    bool loaded_ = false;
};
