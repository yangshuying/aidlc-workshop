#pragma once
#include <string>
#include <uuid/uuid.h>

namespace UuidGenerator {

inline std::string generate() {
    uuid_t uuid;
    uuid_generate_random(uuid);
    char str[37];
    uuid_unparse_lower(uuid, str);
    return std::string(str);
}

} // namespace UuidGenerator
