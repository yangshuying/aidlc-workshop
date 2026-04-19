cmake_minimum_required(VERSION 3.16)
project(awsomeshop-backend CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

find_package(Drogon REQUIRED)
find_package(RapidJSON REQUIRED)
find_package(SQLite3 REQUIRED)
find_package(jwt-cpp REQUIRED)
find_package(OpenSSL REQUIRED)
find_package(picojson REQUIRED)

file(GLOB_RECURSE SOURCES
    "main.cpp"
    "utils/*.cpp"
    "repositories/*.cpp"
    "services/*.cpp"
    "middleware/*.cpp"
    "controllers/*.cpp"
)

add_executable(awsomeshop-server ${SOURCES})

target_include_directories(awsomeshop-server PRIVATE 
    ${CMAKE_CURRENT_SOURCE_DIR}
    ${RapidJSON_INCLUDE_DIRS}
)

target_link_libraries(awsomeshop-server
    Drogon::Drogon
    SQLite::SQLite3
    jwt-cpp::jwt-cpp
    picojson::picojson
    OpenSSL::SSL
    OpenSSL::Crypto
)

# macOS: 链接 uuid 系统库
if(APPLE)
    target_link_libraries(awsomeshop-server "-framework CoreFoundation")
endif()
