#pragma once
#include <drogon/HttpController.h>

class RedemptionController : public drogon::HttpController<RedemptionController> {
public:
    METHOD_LIST_BEGIN
    ADD_METHOD_TO(RedemptionController::createRedemption, "/api/redemptions", drogon::Post, "JwtFilter");
    ADD_METHOD_TO(RedemptionController::getRedemptions, "/api/redemptions", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(RedemptionController::getRedemptionDetails, "/api/redemptions/{id}", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(RedemptionController::confirmRedemption, "/api/redemptions/{id}/confirm", drogon::Put, "AdminFilter");
    ADD_METHOD_TO(RedemptionController::cancelRedemption, "/api/redemptions/{id}/cancel", drogon::Put, "JwtFilter");
    ADD_METHOD_TO(RedemptionController::getCreditBalance, "/api/redemptions/credits/balance", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(RedemptionController::getCreditTransactions, "/api/redemptions/credits/transactions", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(RedemptionController::adjustCredits, "/api/redemptions/credits/adjust", drogon::Post, "AdminFilter");
    METHOD_LIST_END

    void createRedemption(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getRedemptions(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getRedemptionDetails(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void confirmRedemption(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void cancelRedemption(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void getCreditBalance(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getCreditTransactions(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void adjustCredits(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
};
