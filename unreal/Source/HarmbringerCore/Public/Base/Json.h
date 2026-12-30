// Small JSON reader for the game data. Keeps the order of object keys, because weighted picks depend on it.
#pragma once
#include "Base/Api.h"
#include <string>
#include <string_view>
#include <utility>
#include <vector>

namespace hb {

class HARMBRINGERCORE_API Json {
public:
	enum class Kind { Null, Bool, Number, String, Array, Object };

	static Json Parse(std::string_view Text, std::string* Error = nullptr);

	Kind Type() const { return Type_; }
	bool IsNull() const { return Type_ == Kind::Null; }
	// Truthy like in JavaScript.
	explicit operator bool() const;
	double Num(double Default = 0) const { return Type_ == Kind::Number ? Number_ : Type_ == Kind::Bool ? (Bool_ ? 1 : 0) : Default; }
	int Int(int Default = 0) const { return Type_ == Kind::Number ? static_cast<int>(Number_) : Default; }
	bool Bool() const { return static_cast<bool>(*this); }
	const std::string& Str() const { return String_; }

	size_t Size() const { return Type_ == Kind::Object ? Members_.size() : Items_.size(); }
	const std::vector<Json>& Items() const { return Items_; }
	const std::vector<std::pair<std::string, Json>>& Members() const { return Members_; }
	bool Has(std::string_view Key) const { return !(*this)[Key].IsNull(); }
	// Missing keys and indices give a shared null value.
	const Json& operator[](std::string_view Key) const;
	const Json& operator[](const char* Key) const { return (*this)[std::string_view(Key)]; }
	const Json& At(size_t Index) const;

private:
	friend class JsonReader;
	Kind Type_ = Kind::Null;
	bool Bool_ = false;
	double Number_ = 0;
	std::string String_;
	std::vector<Json> Items_;
	std::vector<std::pair<std::string, Json>> Members_;
};

} // namespace hb
