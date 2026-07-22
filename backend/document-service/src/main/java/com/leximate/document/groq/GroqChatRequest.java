package com.leximate.document.groq;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public record GroqChatRequest(
        String model,
        List<Message> messages,
        @JsonProperty("response_format") ResponseFormat responseFormat,
        double temperature
) {

    public record Message(String role, Object content) {
    }

    public record TextPart(String type, String text) {
        public static TextPart of(String text) {
            return new TextPart("text", text);
        }
    }

    public record ImagePart(String type, @JsonProperty("image_url") ImageUrl imageUrl) {
        public static ImagePart of(String dataUri) {
            return new ImagePart("image_url", new ImageUrl(dataUri));
        }
    }

    public record ImageUrl(String url) {
    }

    public record ResponseFormat(String type) {
        public static ResponseFormat jsonObject() {
            return new ResponseFormat("json_object");
        }
    }
}
