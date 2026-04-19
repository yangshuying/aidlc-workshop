#pragma once
#include <stdexcept>
#include <string>

class NotFoundException : public std::runtime_error {
public:
    explicit NotFoundException(const std::string& resource)
        : std::runtime_error(resource + "不存在") {}
};

class ValidationException : public std::runtime_error {
public:
    explicit ValidationException(const std::string& msg)
        : std::runtime_error(msg) {}
};

class UnauthorizedException : public std::runtime_error {
public:
    explicit UnauthorizedException(const std::string& msg = "未授权")
        : std::runtime_error(msg) {}
};

class ForbiddenException : public std::runtime_error {
public:
    explicit ForbiddenException(const std::string& msg = "权限不足")
        : std::runtime_error(msg) {}
};
