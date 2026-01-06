package ru.ash.hairdress_web.bot;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.telegram.telegrambots.bots.TelegramLongPollingBot;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.InlineKeyboardMarkup;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.InlineKeyboardButton;
import org.telegram.telegrambots.meta.api.objects.webapp.WebAppInfo;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;

import java.util.List;

@Component
public class TelegramWebAppBot extends TelegramLongPollingBot {

    @Value("${telegram.bot.username}")
    private String botUsername;

    @Value("${webapp.url}")
    private String webAppUrl;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public TelegramWebAppBot(@Value("${telegram.bot.token}") String botToken) {
        super(botToken);
    }

    @Override
    public String getBotUsername() {
        return botUsername;
    }

    @Override
    public void onUpdateReceived(Update update) {
        try {
            handleUpdate(update);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void handleUpdate(Update update) {
        if (update.hasMessage() && update.getMessage().hasText()) {
            handleTextMessage(update.getMessage());
        }
    }

    private void handleTextMessage(org.telegram.telegrambots.meta.api.objects.Message message) {
        String text = message.getText();
        Long chatId = message.getChatId();

        switch (text) {
            case "/start":
                sendStartMessage(chatId);
                break;
            case "/help":
                sendHelpMessage(chatId);
                break;
            case "/settings":
                sendMessage(chatId, "Настройки пока не доступны");
                break;
            default:
                sendMessage(chatId, "Неизвестная команда. Используйте /start");
        }
    }

    private void sendStartMessage(Long chatId) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId.toString());
        message.setText("Добро пожаловать в тестовый WebApp!\n\n" +
                "Нажмите кнопку ниже, чтобы открыть приложение:");

        InlineKeyboardButton webAppButton = new InlineKeyboardButton();
        webAppButton.setText("📱 Открыть WebApp");
        WebAppInfo webAppInfo = new WebAppInfo();
        webAppInfo.setUrl(webAppUrl);
        webAppButton.setWebApp(webAppInfo);

        InlineKeyboardMarkup keyboard = new InlineKeyboardMarkup();
        keyboard.setKeyboard(List.of(List.of(webAppButton)));
        message.setReplyMarkup(keyboard);

        try {
            execute(message);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
    }

    private void sendHelpMessage(Long chatId) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId.toString());
        message.setText("""
            📚 Доступные команды:
            
            /start - Запустить бота и открыть WebApp
            /help - Показать это сообщение
            
            🔧 После открытия WebApp вы можете:
            • Тестировать интерфейс
            • Отправлять данные в бота
            • Получать ответы""");

        try {
            execute(message);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
    }

    private void sendMessage(Long chatId, String text) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId.toString());
        message.setText(text);

        try {
            execute(message);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
    }
}