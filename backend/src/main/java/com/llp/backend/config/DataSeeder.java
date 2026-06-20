package com.llp.backend.config;

import com.llp.backend.entity.*;
import com.llp.backend.repository.SpeakingPromptRepository;
import com.llp.backend.repository.VideoRepository;
import com.llp.backend.repository.VocabWordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final VideoRepository videoRepository;
    private final VocabWordRepository vocabWordRepository;
    private final SpeakingPromptRepository speakingPromptRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (videoRepository.count() == 0) {
            seedVideos();
        }
        if (speakingPromptRepository.count() == 0) {
            seedSpeakingPrompts();
        }
        if (vocabWordRepository.count() == 0) {
            seedVocab();
        }
    }

    private void seedVideos() {
        videoRepository.saveAll(List.of(
                video("World leaders meet for the annual climate summit", "BBC News", "/thumbnails/news-anchor.png", 165, Level.B1, Category.NEWS, true, false),
                video("A quiet conversation that changes everything", "Indie Film Club", "/thumbnails/movie-scene.png", 224, Level.B2, Category.MOVIES_TV, false, true),
                video("Acoustic session: slow ballad with clear lyrics", "Live Lounge", "/thumbnails/music-stage.png", 198, Level.A2, Category.SONGS, true, false),
                video("How to pitch your startup in five minutes", "TED Business", "/thumbnails/business-meeting.png", 312, Level.C1, Category.BUSINESS, false, false),
                video("A walking tour through the old town streets", "Wander Daily", "/thumbnails/travel-city.png", 142, Level.A2, Category.TRAVEL, false, true),
                video("Making breakfast and chatting about the weekend", "Everyday English", "/thumbnails/daily-kitchen.png", 96, Level.A1, Category.DAILY_LIFE, true, false),
                video("Breaking: markets react to new economic report", "CNN10", "/thumbnails/news-world.png", 254, Level.B2, Category.NEWS, false, false),
                video("Talk show: an actor talks about their new role", "Late Night Live", "/thumbnails/talk-show.png", 287, Level.B1, Category.MOVIES_TV, true, false),
                video("Negotiating a deal: phrases for the boardroom", "Business Fluent", "/thumbnails/business-meeting.png", 178, Level.C2, Category.BUSINESS, false, true),
                video("Ordering food and asking for directions abroad", "Wander Daily", "/thumbnails/travel-city.png", 88, Level.A1, Category.TRAVEL, false, false),
                video("Chart-topping pop hit with sing-along subtitles", "Top Hits", "/thumbnails/music-stage.png", 205, Level.B1, Category.SONGS, false, false),
                video("Roommates plan a dinner party together", "Everyday English", "/thumbnails/daily-kitchen.png", 134, Level.A2, Category.DAILY_LIFE, false, false)
        ));
    }

    private void seedSpeakingPrompts() {
        speakingPromptRepository.saveAll(List.of(
                SpeakingPrompt.builder().text("The weather is lovely today.").ipa("/ðə ˈwɛð.ər ɪz ˈlʌv.li təˈdeɪ/").level(Level.A1).build(),
                SpeakingPrompt.builder().text("I would like a cup of coffee.").ipa("/aɪ wʊd laɪk ə kʌp əv ˈkɔː.fi/").level(Level.A1).build(),
                SpeakingPrompt.builder().text("Could you repeat that, please?").ipa("/kʊd ju rɪˈpiːt ðæt pliːz/").level(Level.A2).build()
        ));
    }

    private void seedVocab() {
        Map<String, Video> byTitle = videoRepository.findAll().stream()
                .collect(java.util.stream.Collectors.toMap(Video::getTitle, v -> v));

        vocabWordRepository.saveAll(List.of(
                vocab("summit", "/ˈsʌm.ɪt/", "an important formal meeting between leaders",
                        "World leaders met at the climate _____ in Paris.",
                        byTitle.get("World leaders meet for the annual climate summit"),
                        List.of("valley", "session", "ceremony")),
                vocab("pitch", "/pɪtʃ/", "a short persuasive presentation of an idea",
                        "She gave a confident _____ to the investors.",
                        byTitle.get("How to pitch your startup in five minutes"),
                        List.of("speech", "report", "lecture")),
                vocab("negotiate", "/nɪˈɡoʊ.ʃi.eɪt/", "to discuss something to reach an agreement",
                        "They had to _____ a better price for the contract.",
                        byTitle.get("Negotiating a deal: phrases for the boardroom"),
                        List.of("announce", "celebrate", "cancel")),
                vocab("directions", "/dəˈrek.ʃənz/", "instructions on how to get somewhere",
                        "I asked a local for _____ to the station.",
                        byTitle.get("Ordering food and asking for directions abroad"),
                        List.of("decisions", "donations", "descriptions")),
                vocab("ballad", "/ˈbæl.əd/", "a slow, emotional song",
                        "The singer closed the show with a gentle _____.",
                        byTitle.get("Acoustic session: slow ballad with clear lyrics"),
                        List.of("anthem", "chorus", "rhythm")),
                vocab("react", "/riˈækt/", "to respond to something that has happened",
                        "Investors began to _____ to the surprising news.",
                        byTitle.get("Breaking: markets react to new economic report"),
                        List.of("retire", "reduce", "replace"))
        ));
    }

    private Video video(String title, String source, String thumbnail, int duration, Level level, Category category, boolean popular, boolean isNew) {
        return Video.builder()
                .title(title)
                .source(source)
                .thumbnail(thumbnail)
                .durationSeconds(duration)
                .level(level)
                .category(category)
                .popular(popular)
                .isNew(isNew)
                .videoUrl("https://example.com/videos/" + title.replaceAll("[^a-zA-Z0-9]+", "-").toLowerCase())
                .build();
    }

    private VocabWord vocab(String word, String ipa, String definition, String example, Video sourceVideo, List<String> distractors) {
        return VocabWord.builder()
                .word(word)
                .ipa(ipa)
                .definition(definition)
                .example(example)
                .sourceVideo(sourceVideo)
                .distractors(distractors)
                .build();
    }
}
