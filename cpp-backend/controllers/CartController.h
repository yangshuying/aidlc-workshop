#pragma once
#include <drogon/HttpController.h>

class CartController : public drogon::HttpController<CartController> {
public:
    METHOD_LIST_BEGIN
    ADD_METHOD_TO(CartController::getCart, "/api/cart", drogon::Get, "JwtFilter");
    ADD_METHOD_TO(CartController::addToCart, "/api/cart/items", drogon::Post, "JwtFilter");
    ADD_METHOD_TO(CartController::updateCartItem, "/api/cart/items/{product_id}", drogon::Put, "JwtFilter");
    ADD_METHOD_TO(CartController::removeFromCart, "/api/cart/items/{product_id}", drogon::Delete, "JwtFilter");
    ADD_METHOD_TO(CartController::clearCart, "/api/cart", drogon::Delete, "JwtFilter");
    METHOD_LIST_END

    void getCart(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void addToCart(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
    void updateCartItem(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string productId);
    void removeFromCart(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback, std::string productId);
    void clearCart(const drogon::HttpRequestPtr &req, std::function<void(const drogon::HttpResponsePtr &)> &&callback);
};
