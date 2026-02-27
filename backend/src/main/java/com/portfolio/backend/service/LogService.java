package com.portfolio.backend.service;

import org.springframework.stereotype.Service;

import java.io.File;
import java.io.RandomAccessFile;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
public class LogService {

    public String tail(String filePath, int lines) {
        lines = Math.max(50, Math.min(lines, 2000)); 

        File file = new File(filePath);
        if (!file.exists()) return "Log file not found: " + filePath;

        try (RandomAccessFile raf = new RandomAccessFile(file, "r")) {
            long fileLength = raf.length();
            long pointer = fileLength - 1;
            int lineCount = 0;

            StringBuilder sb = new StringBuilder();
            while (pointer >= 0 && lineCount < lines) {
                raf.seek(pointer);
                int readByte = raf.readByte();
                if (readByte == '\n') {
                    lineCount++;
                }
                sb.append((char) readByte);
                pointer--;
            }
            sb.reverse();
            return sb.toString();
        } catch (Exception e) {
            return "Error reading logs: " + e.getMessage();
        }
    }

    public String getLogFilePath(String level) {
        String base = "logs/student-portfolio";
        if (level == null) level = "INFO";
        level = level.toUpperCase();

        return switch (level) {
            case "DEBUG" -> base + "-debug.log";
            case "ERROR" -> base + "-error.log";
            default -> base + "-info.log";
        };
    }

    public List<String> listLevels() {
        List<String> levels = new ArrayList<>();
        levels.add("INFO");
        levels.add("DEBUG");
        levels.add("ERROR");
        return levels;
    }
}
