#pragma once
#include <drogon/HttpController.h>

class SystemController : public drogon::HttpController<SystemController> {
public:
    METHOD_LIST_BEGIN
    ADD_METHOD_TO(SystemController::apiRoot, "/api", drogon::Get);
    ADD_METHOD_TO(SystemController::healthCheck, "/api/health", drogon::Get);
    METHOD_LIST_END

    void apiRoot(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void healthCheck(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
};
