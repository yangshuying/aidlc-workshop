#pragma once
#include <drogon/HttpResponse.h>
#include <rapidjson/document.h>
#include <rapidjson/writer.h>
#include <rapidjson/stringbuffer.h>
#include <string>

// 统一 JSON 响应构建工具
namespace JsonHelper {

inline std::string toJsonString(const rapidjson::Document& doc) {
    rapidjson::StringBuffer buffer;
    rapidjson::Writer<rapidjson::StringBuffer> writer(buffer);
    doc.Accept(writer);
    return buffer.GetString();
}

inline drogon::HttpResponsePtr successResponse(
    const std::string& message = "操作成功",
    const rapidjson::Value* data = nullptr,
    rapidjson::Document::AllocatorType* alloc = nullptr)
{
    rapidjson::Document doc(rapidjson::kObjectType);
    auto& a = doc.GetAllocator();
    doc.AddMember("success", true, a);
    doc.AddMember("message", rapidjson::Value(message.c_str(), a), a);
    if (data && alloc) {
        rapidjson::Value dataCopy(*data, a);
        doc.AddMember("data", dataCopy, a);
    } else {
        doc.AddMember("data", rapidjson::Value(rapidjson::kNullType), a);
    }

    auto resp = drogon::HttpResponse::newHttpResponse();
    resp->setContentTypeCode(drogon::CT_APPLICATION_JSON);
    resp->setBody(toJsonString(doc));
    return resp;
}

inline drogon::HttpResponsePtr successResponseWithData(
    rapidjson::Document& dataDoc,
    const std::string& message = "操作成功")
{
    rapidjson::Document doc(rapidjson::kObjectType);
    auto& a = doc.GetAllocator();
    doc.AddMember("success", true, a);
    doc.AddMember("message", rapidjson::Value(message.c_str(), a), a);
    doc.AddMember("data", rapidjson::Value(dataDoc, a), a);

    auto resp = drogon::HttpResponse::newHttpResponse();
    resp->setContentTypeCode(drogon::CT_APPLICATION_JSON);
    resp->setBody(toJsonString(doc));
    return resp;
}

inline drogon::HttpResponsePtr errorResponse(
    const std::string& message,
    drogon::HttpStatusCode status = drogon::k400BadRequest)
{
    rapidjson::Document doc(rapidjson::kObjectType);
    auto& a = doc.GetAllocator();
    doc.AddMember("success", false, a);
    doc.AddMember("message", rapidjson::Value(message.c_str(), a), a);
    doc.AddMember("status_code", static_cast<int>(status), a);

    auto resp = drogon::HttpResponse::newHttpResponse();
    resp->setStatusCode(status);
    resp->setContentTypeCode(drogon::CT_APPLICATION_JSON);
    resp->setBody(toJsonString(doc));
    return resp;
}

// 从请求体解析 JSON
inline bool parseRequestBody(const drogon::HttpRequestPtr& req, rapidjson::Document& doc) {
    std::string body(req->body());
    if (body.empty()) return false;
    doc.Parse(body.c_str());
    return !doc.HasParseError();
}

} // namespace JsonHelper
