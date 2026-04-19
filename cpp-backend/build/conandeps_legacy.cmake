message(STATUS "Conan: Using CMakeDeps conandeps_legacy.cmake aggregator via include()")
message(STATUS "Conan: It is recommended to use explicit find_package() per dependency instead")

find_package(Drogon)
find_package(RapidJSON)
find_package(SQLite3)
find_package(jwt-cpp)
find_package(OpenSSL)
find_package(picojson)

set(CONANDEPS_LEGACY  Drogon::Drogon  rapidjson  SQLite::SQLite3  jwt-cpp::jwt-cpp  openssl::openssl  picojson::picojson )