#pragma once
#include <string>
#include <vector>

struct ShoppingCart {
    std::string id;
    std::string user_id;
    std::string created_at;
    std::string updated_at;
};

struct CartItem {
    std::string id;
    std::string cart_id;
    std::string product_id;
    int quantity;
    int points_per_item;
    std::string added_at;
    // 查询时附加
    std::string product_name;
    int stock_available;
    int total_points;
};

struct CartSummary {
    int total_items;
    int total_points;
    int item_count;
};

struct Redemption {
    std::string id;
    std::string user_id;
    int total_points;
    int total_items;
    std::string status; // pending, confirmed, cancelled
    std::string created_at;
    std::string updated_at;
};

struct RedemptionItem {
    std::string id;
    std::string redemption_id;
    std::string product_id;
    std::string product_name;
    int quantity;
    int points_per_item;
    int total_points;
};

struct RedemptionDetail {
    Redemption redemption;
    std::vector<RedemptionItem> items;
};

struct DashboardStats {
    struct { int total; int active; int inactive; } users;
    struct { int total; int active; int inactive; } products;
    struct { int total; int pending; int completed; } redemptions;
    int total_points_spent;
};

struct TrendData {
    std::string label;
    int count;
    std::string date;
};

struct DepartmentStat {
    std::string department;
    int employee_count;
    int total_spent;
    int total_redemptions;
};
