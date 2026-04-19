#pragma once
#include <drogon/HttpController.h>

class ProductController : public drogon::HttpController<ProductController> {
public:
    METHOD_LIST_BEGIN
    ADD_METHOD_TO(ProductController::getProducts, "/api/products", drogon::Get);
    ADD_METHOD_TO(ProductController::getProduct, "/api/products/{id}", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(ProductController::createProduct, "/api/products", drogon::Post, "AdminFilter");
    ADD_METHOD_TO(ProductController::updateProduct, "/api/products/{id}", drogon::Put, "AdminFilter");
    ADD_METHOD_TO(ProductController::deleteProduct, "/api/products/{id}", drogon::Delete, "AdminFilter");
    ADD_METHOD_TO(ProductController::getCategories, "/api/products/categories/list", drogon::Get, "JwtFilter");
    METHOD_LIST_END

    void getProducts(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void getProduct(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void createProduct(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void updateProduct(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void deleteProduct(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string id);
    void getCategories(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
};
