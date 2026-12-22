var RtlToolkit = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// src/direction.ts
	/** Scripts written right to left, as a fragment for use inside a regex character class. */
	const RTL_SCRIPTS = "\\p{scx=Arabic}\\p{scx=Hebrew}\\p{scx=Syriac}\\p{scx=Thaana}\\p{scx=Nko}\\p{scx=Adlam}";
	const RTL_LANGUAGES = /* @__PURE__ */ new Set([
		"ar",
		"he",
		"iw",
		"ur",
		"fa",
		"prs",
		"ps",
		"ckb",
		"dv",
		"sd",
		"ug",
		"yi"
	]);
	const RTL_SCRIPT_CODES = /* @__PURE__ */ new Set([
		"arab",
		"hebr",
		"syrc",
		"thaa",
		"nkoo",
		"adlm"
	]);
	/** `isRtlLanguage("fa-AF")` is true. A script in the tag wins: `"ar-Latn"` is false. */
	function isRtlLanguage(language) {
		const [primary, second = ""] = language.toLowerCase().split(/[-_]/);
		if (/^[a-z]{4}$/.test(second)) return RTL_SCRIPT_CODES.has(second);
		return RTL_LANGUAGES.has(primary);
	}
	const LETTER$1 = /\p{L}/u;
	const RTL_CHARACTER = new RegExp(`[${RTL_SCRIPTS}]`, "u");
	/**
	* Direction of the first letter, the same rule browsers use for `dir="auto"`.
	* Text with no letters (empty, digits, punctuation) is "neutral".
	*/
	function detectDirection(text) {
		let isolateDepth = 0;
		for (const character of text) if (/[\u2066-\u2068]/.test(character)) isolateDepth++;
		else if (character === "⁩") isolateDepth = Math.max(0, isolateDepth - 1);
		else if (isolateDepth === 0 && LETTER$1.test(character)) return RTL_CHARACTER.test(character) ? "rtl" : "ltr";
		return "neutral";
	}
	// src/isolate.ts
	const OPEN = {
		ltr: "⁦",
		rtl: "⁧",
		auto: "⁨"
	};
	const CLOSE = "⁩";
	/** Wrap one piece of text so it cannot disturb the order of the text around it. */
	function isolate(text, direction = "auto") {
		return text === "" ? "" : OPEN[direction] + text + CLOSE;
	}
	const DIGIT = "[0-9٠-٩۰-۹]";
	const NUMBER = `${DIGIT}+(?:[.,٫٬]${DIGIT}+)*`;
	const NOT_AFTER_WORD = "(?<![\\p{L}\\p{M}\\p{N}])";
	const DONE = "[\\u2066-\\u2068][^\\u2069]*\\u2069";
	const LINK = "(?:https?://|www\\.)(?:\\([^\\s()]*\\)|[^\\s،؛؟()])*(?<![.,:;!?\"'»\\]}])";
	const LETTER = `(?![${RTL_SCRIPTS}])\\p{L}`;
	const WORD_PART = `(?:${LETTER}|\\p{M}|${DIGIT}|[+#%*$€£¥])`;
	const WORD = `(?:${NOT_AFTER_WORD}(?:[@#.$€£~/+-]?${DIGIT}[0-9٠-٩۰-۹._-]*|[@#.$€£~/+-]))?${LETTER}(?:${WORD_PART}|[.,:;!?'’@&/\\\\_=~|-]+(?=${WORD_PART})|\\([^\\s()${RTL_SCRIPTS}]*\\))*`;
	const PHRASE = `${WORD}(?:[^\\p{L}\\p{N}\\n،؛؟؋﷼₪\\u2066-\\u2069]{1,3}${WORD}|[ :#-]{1,2}${NUMBER})*`;
	const CODE = "(?:AED|AFN|EGP|EUR|GBP|ILS|INR|IRR|KWD|PKR|QAR|SAR|TRY|USD)\\b";
	const PRICE = `(?:(?<![\\p{L}\\p{M}])[-−+])?[$€£¥₹]\\s?${NUMBER}(?: ?${CODE})?|(?<!${DIGIT})${NUMBER} ?(?:[$€£¥₹]|${CODE})`;
	const GROUP = `(?:${DIGIT}+|\\(${DIGIT}+\\))`;
	const NEXT_GROUP = `[ ().\\-–/]{1,2}${DIGIT}+`;
	const PHONE = `(?<!${DIGIT})(?=(?:[ +().\\-–/]{0,2}${DIGIT}){7})(?:\\+?${GROUP}(?:${NEXT_GROUP}){2,}|(?:\\+${GROUP}|[0٠۰]${DIGIT}*|\\([0٠۰]${DIGIT}*\\))(?:${NEXT_GROUP})*)`;
	const LTR_RUN = new RegExp([
		DONE,
		LINK,
		PHRASE,
		PRICE,
		PHONE
	].join("|"), "gu");
	const ARABIC_DIGIT_GAP = /[٠-٩](?=[^\p{L}\p{N}]+[٠-٩])/gu;
	/**
	* Isolate the left-to-right parts of a right-to-left sentence: English words, emails, links,
	* prices and phone numbers. For display only: the marks are invisible but stay in copied text.
	*/
	function isolateMixed(text) {
		return text.replace(LTR_RUN, (run) => /^[\u2066-\u2068]/.test(run) ? run : isolate(run.replace(ARABIC_DIGIT_GAP, "$&‎"), "ltr"));
	}
	// src/digits.ts
	const ZERO = {
		western: 48,
		arabic: 1632,
		persian: 1776
	};
	const DEFAULTS = /* @__PURE__ */ new Map([
		["ar", "arabic"],
		["fa", "persian"],
		["prs", "persian"],
		["ps", "persian"],
		["ur", "persian"]
	]);
	/** Convert every digit in the text. Everything else is left alone. */
	function convertDigits(text, to) {
		return text.replace(/[0-9٠-٩۰-۹]/g, (digit) => String.fromCharCode(ZERO[to] + (digit.charCodeAt(0) & 15)));
	}
	/** The usual digits for a language tag. Languages not listed above, Hebrew included, use western. */
	function defaultDigits(language) {
		return DEFAULTS.get(language.toLowerCase().split(/[-_]/)[0]) ?? "western";
	}
	const EMAIL_PART = "[\\p{L}\\p{M}\\p{N}-]+";
	const ADDRESS_OR_DIGITS = new RegExp(`(${LINK}|${`(?<![\\p{L}\\p{M}\\p{N}._%+'-])[\\p{L}\\p{M}\\p{N}._%+'-]+@${EMAIL_PART}(?:\\.${EMAIL_PART})*\\.\\p{L}${EMAIL_PART}`}|(?<![A-Za-z0-9.-])[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}(?![A-Za-z0-9])(?:[/?#:][^\\s،؛؟()]*)?)|[0-9٠-٩۰-۹]+`, "gu");
	/**
	* Convert digits to the language's default, or to `digits` when given.
	* Emails and links are left alone, because other digits would break them.
	*/
	function localizeDigits(text, language, digits = defaultDigits(language)) {
		return text.replace(ADDRESS_OR_DIGITS, (match, address) => address ?? convertDigits(match, digits));
	}
	// src/parse.ts
	const MARKS = "\\u061C\\u200E\\u200F\\u202A-\\u202E\\u2066-\\u2069";
	const EDGES = new RegExp(`^[\\s${MARKS}]+|(?<![\\s${MARKS}])[\\s${MARKS}]+$|(?<=^[\\s${MARKS}]*[+\\-−])[${MARKS}]+`, "g");
	const THOUSANDS = "[1-9]\\d{0,2}([,٬])\\d{3}(?:\\1\\d{3})*";
	const SOUTH_ASIAN = "[1-9]\\d?([,٬])(?:\\d{2}\\2)*\\d{3}";
	const DECIMALS = "(?:[.٫]\\d+)?";
	const STANDARD = new RegExp(`^[+\\-−]?(?:${THOUSANDS}|\\d+)${DECIMALS}$`);
	const WITH_SOUTH_ASIAN = new RegExp(`^[+\\-−]?(?:${THOUSANDS}|${SOUTH_ASIAN}|\\d+)${DECIMALS}$`);
	const fail = (reason) => ({
		ok: false,
		reason
	});
	/**
	* Read a number typed with Western, Arabic or Persian digits.
	* "," and "٬" separate thousands; "." and "٫" start the decimals.
	*/
	function parseNumber(text, options = {}) {
		if (typeof text !== "string") return fail("invalid");
		const number = convertDigits(text, "western").replace(EDGES, "");
		if (number === "") return fail("empty");
		if (!(options.southAsianGrouping ? WITH_SOUTH_ASIAN : STANDARD).test(number)) {
			const onlyDigitsAndSeparators = /^[+\-−]?[\d.,٫٬]+$/.test(number) && /\d/.test(number);
			return fail(onlyDigitsAndSeparators ? "unclear-separators" : "invalid");
		}
		const plain = number.replace(/[,٬]/g, "").replace("٫", ".").replace("−", "-");
		if (plain.replace(/\D/g, "").replace(/^0+/, "").length > 15) return fail("too-many-digits");
		return {
			ok: true,
			value: Number(plain)
		};
	}
	exports.convertDigits = convertDigits;
	exports.defaultDigits = defaultDigits;
	exports.detectDirection = detectDirection;
	exports.isRtlLanguage = isRtlLanguage;
	exports.isolate = isolate;
	exports.isolateMixed = isolateMixed;
	exports.localizeDigits = localizeDigits;
	exports.parseNumber = parseNumber;
	return exports;
})({});
