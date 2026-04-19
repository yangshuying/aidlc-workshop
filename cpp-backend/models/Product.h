#pragma once
#include <string>

struct Product {
    std::string id;
    std::string name;
    std::string description;
    int points_required;
    std::string category;
    std::string image_s3_path;
    int stock_quantity = 0;
    std::string status = "active";
    std::string created_at;
    std::string updated_at;
    std::string deleted_at;
};

struct PopularProduct {
    std::string product_id;
    std::string product_name;
    int redemption_count;
    int total_points;
};
