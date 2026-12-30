#include "Core/Json.h"
#include <cstdlib>

namespace hb {

static const Json& NullJson() { static const Json Null; return Null; }

Json::operator bool() const {
	switch (Type_) {
	case Kind::Null: return false;
	case Kind::Bool: return Bool_;
	case Kind::Number: return Number_ != 0;
	case Kind::String: return !String_.empty();
	default: return true;
	}
}
const Json& Json::operator[](std::string_view Key) const {
	for (const auto& M : Members_) if (M.first == Key) return M.second;
	return NullJson();
}
const Json& Json::At(size_t Index) const { return Index < Items_.size() ? Items_[Index] : NullJson(); }

class JsonReader {
public:
	explicit JsonReader(std::string_view InText) : Text(InText) {}
	bool Ok = true;
	size_t Pos = 0;

	Json Value() {
		Skip();
		Json V;
		if (Pos >= Text.size()) return Fail();
		const char C = Text[Pos];
		if (C == '{') return Object();
		if (C == '[') return Array();
		if (C == '"') { V.Type_ = Json::Kind::String; V.String_ = String(); return V; }
		if (Word("true")) { V.Type_ = Json::Kind::Bool; V.Bool_ = true; return V; }
		if (Word("false")) { V.Type_ = Json::Kind::Bool; return V; }
		if (Word("null")) return V;
		return Number();
	}
	void Skip() { while (Pos < Text.size() && (Text[Pos] == ' ' || Text[Pos] == '\n' || Text[Pos] == '\r' || Text[Pos] == '\t')) ++Pos; }

private:
	std::string_view Text;

	Json Fail() { Ok = false; Pos = Text.size(); return Json(); }
	bool Word(std::string_view W) { if (Text.substr(Pos, W.size()) != W) return false; Pos += W.size(); return true; }
	bool Take(char C) { Skip(); if (Pos < Text.size() && Text[Pos] == C) { ++Pos; return true; } return false; }

	Json Number() {
		const size_t Start = Pos;
		while (Pos < Text.size() && std::string_view("+-.eE0123456789").find(Text[Pos]) != std::string_view::npos) ++Pos;
		if (Pos == Start) return Fail();
		Json V; V.Type_ = Json::Kind::Number;
		V.Number_ = std::strtod(std::string(Text.substr(Start, Pos - Start)).c_str(), nullptr);
		return V;
	}
	Json Array() {
		Json V; V.Type_ = Json::Kind::Array; ++Pos;
		if (Take(']')) return V;
		do { V.Items_.push_back(Value()); } while (Ok && Take(','));
		return Take(']') ? V : Fail();
	}
	Json Object() {
		Json V; V.Type_ = Json::Kind::Object; ++Pos;
		if (Take('}')) return V;
		do {
			Skip(); if (Pos >= Text.size() || Text[Pos] != '"') return Fail();
			std::string Key = String();
			if (!Take(':')) return Fail();
			V.Members_.emplace_back(std::move(Key), Value());
		} while (Ok && Take(','));
		return Take('}') ? V : Fail();
	}
	static void AppendUtf8(std::string& Out, unsigned Code) {
		if (Code < 0x80) Out += static_cast<char>(Code);
		else if (Code < 0x800) { Out += static_cast<char>(0xC0 | (Code >> 6)); Out += static_cast<char>(0x80 | (Code & 63)); }
		else if (Code < 0x10000) { Out += static_cast<char>(0xE0 | (Code >> 12)); Out += static_cast<char>(0x80 | ((Code >> 6) & 63)); Out += static_cast<char>(0x80 | (Code & 63)); }
		else { Out += static_cast<char>(0xF0 | (Code >> 18)); Out += static_cast<char>(0x80 | ((Code >> 12) & 63)); Out += static_cast<char>(0x80 | ((Code >> 6) & 63)); Out += static_cast<char>(0x80 | (Code & 63)); }
	}
	unsigned Hex4() { const unsigned V = static_cast<unsigned>(std::strtoul(std::string(Text.substr(Pos, 4)).c_str(), nullptr, 16)); Pos += 4; return V; }
	std::string String() {
		std::string Out; ++Pos;
		while (Pos < Text.size() && Text[Pos] != '"') {
			char C = Text[Pos++];
			if (C != '\\') { Out += C; continue; }
			if (Pos >= Text.size()) break;
			C = Text[Pos++];
			if (C == 'n') Out += '\n'; else if (C == 't') Out += '\t'; else if (C == 'r') Out += '\r'; else if (C == 'b') Out += '\b'; else if (C == 'f') Out += '\f';
			else if (C == 'u') {
				unsigned Code = Hex4();
				if (Code >= 0xD800 && Code < 0xDC00 && Text.substr(Pos, 2) == "\\u") { Pos += 2; Code = 0x10000 + ((Code - 0xD800) << 10) + (Hex4() - 0xDC00); }
				AppendUtf8(Out, Code);
			} else Out += C;
		}
		if (Pos >= Text.size()) Ok = false; else ++Pos;
		return Out;
	}
};

Json Json::Parse(std::string_view Text, std::string* Error) {
	JsonReader R(Text);
	Json V = R.Value(); R.Skip();
	if (R.Ok && R.Pos != Text.size()) R.Ok = false;
	if (!R.Ok) { if (Error) *Error = "JSON error"; return Json(); }
	return V;
}

} // namespace hb
