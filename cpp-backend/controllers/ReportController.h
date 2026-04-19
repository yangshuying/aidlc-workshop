#pragma once
#include <drogon/HttpController.h>

class ReportController : public drogon::HttpController<ReportController> {
public:
    METHOD_LIST_BEGIN
    ADD_METHOD_TO(ReportController::getDashboardStats, "/api/reports/dashboard", drogon::Get, "AdminFilter");
    ADD_METHOD_TO(ReportController::getRedemptionTrends, "/api/reports/redemption-trends", drogon::Get, "AdminFilter");
    ADD_METHOD_TO(ReportController::getPopularProducts, "/api/reports/popular-products", drogon::Get, "AdminFilter");
    ADD_METHOD_TO(ReportController::getDepartmentStats, "/api/reports/department-stats", drogon::Get, "AdminFilter");
    ADD_METHOD_TO(ReportController::getUserActivity, "/api/reports/user-activity/{user_id}", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(ReportController::getMyActivity, "/api/reports/my-activity", drogon::Get, "JwtFilter");
    METHOD_LIST_END

    void getDashboardStats(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getRedemptionTrends(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getPopularProducts(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getDepartmentStats(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getUserActivity(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string userId);
    void getMyActivity(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
};
