#pragma once
#include <string>

struct User {
    std::string id;
    std::string cognito_user_id;
    std::string email;
    std::string full_name;
    std::string department;
    std::string role;
    std::string location;
    std::string status = "active";
    std::string created_at;
    std::string updated_at;
    std::string deleted_at;
    std::string password_hash; // Mock 模式下存储密码
};

struct CreditBalance {
    std::string id;
    std::string user_id;
    int current_balance = 100;
    int total_earned = 100;
    int total_spent = 0;
    std::string updated_at;
};

struct CreditTransaction {
    std::string id;
    std::string user_id;
    std::string transaction_type; // earn, spend, adjust
    int amount;
    int balance_after;
    std::string reason;
    std::string reference_id;
    std::string reference_type;
    std::string created_at;
};

struct UserInfo {
    std::string user_id;
    std::string email;
    std::string full_name;
    std::string department;
    std::string role;
};

struct CreditSummary {
    int current_balance;
    int total_earned;
    int total_spent;
};

struct UserActivityReport {
    std::string user_id;
    std::string full_name;
    int total_redemptions;
    int total_points_spent;
    int current_balance;
};
