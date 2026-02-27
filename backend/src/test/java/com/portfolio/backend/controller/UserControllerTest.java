package com.portfolio.backend.controller;

import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.backend.dto.LoginRequest;
import com.portfolio.backend.model.Achievement;
import com.portfolio.backend.model.Certificate;
import com.portfolio.backend.model.Project;
import com.portfolio.backend.model.User;
import com.portfolio.backend.repository.UserRepository;
import com.portfolio.backend.service.UserService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(UserController.class)
@AutoConfigureMockMvc(addFilters = false)
class UserControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;

    @MockBean UserRepository userRepository;
    @MockBean UserService userService;
    private User user(String id, String username, boolean isPublic) {
        User u = new User();
      
        u.setId(id);
        u.setUsername(username);
        u.setPassword("secret");
        u.setIsPublic(isPublic);
        return u;
    }

    @Test
    @DisplayName("GET /api/users -> 200 + list")
    void getAllUsers_ok() throws Exception {
        when(userRepository.findAll()).thenReturn(List.of(
                user("1", "nur", true),
                user("2", "test", false)
        ));

        mockMvc.perform(get("/api/users"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));

        verify(userRepository).findAll();
    }

    @Test
    @DisplayName("GET /api/users/public -> 200 + public users")
    void getPublicUsers_ok() throws Exception {
        when(userRepository.findByIsPublic(true)).thenReturn(List.of(
                user("1", "nur", true)
        ));

        mockMvc.perform(get("/api/users/public"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));

        verify(userRepository).findByIsPublic(true);
    }

    @Nested
    class GetUserById {

        @Test
        @DisplayName("GET /api/users/{id} -> 200 when found")
        void getUserById_found() throws Exception {
            when(userRepository.findById("1")).thenReturn(Optional.of(user("1", "nur", true)));

            mockMvc.perform(get("/api/users/1"))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));

            verify(userRepository).findById("1");
        }

        @Test
        @DisplayName("GET /api/users/{id} -> 404 when not found")
        void getUserById_notFound() throws Exception {
            when(userRepository.findById("404")).thenReturn(Optional.empty());

            mockMvc.perform(get("/api/users/404"))
                    .andExpect(status().isNotFound());

            verify(userRepository).findById("404");
        }
    }

    @Nested
    class Register {

        @Test
        @DisplayName("POST /api/users/register -> 200 when success")
        void register_ok() throws Exception {
            User req = user("x", "newuser", true);
            User saved = user("10", "newuser", true);

            when(userService.register(ArgumentMatchers.any(User.class))).thenReturn(saved);

            mockMvc.perform(post("/api/users/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));

            verify(userService).register(any(User.class));
        }

        @Test
        @DisplayName("POST /api/users/register -> 400 when IllegalArgumentException")
        void register_badRequest() throws Exception {
            User req = user("x", "bad", true);

            when(userService.register(any(User.class)))
                    .thenThrow(new IllegalArgumentException("Username already exists"));

            mockMvc.perform(post("/api/users/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isBadRequest())
                    .andExpect(content().string("Username already exists"));

            verify(userService).register(any(User.class));
        }

        @Test
        @DisplayName("POST /api/users/register -> 500 when unexpected exception")
        void register_serverError() throws Exception {
            User req = user("x", "boom", true);

            when(userService.register(any(User.class)))
                    .thenThrow(new RuntimeException("DB down"));

            mockMvc.perform(post("/api/users/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isInternalServerError())
                    .andExpect(content().string(org.hamcrest.Matchers.containsString("Сервер қатесі:")));

            verify(userService).register(any(User.class));
        }
    }

    @Nested
    class Login {

        @Test
        @DisplayName("POST /api/users/login -> 200 when credentials ok")
        void login_ok() throws Exception {
            LoginRequest req = new LoginRequest();
            req.setUsername("nur");
            req.setPassword("123");

            when(userService.authenticate("nur", "123"))
                    .thenReturn(Optional.of(user("1", "nur", true)));

            mockMvc.perform(post("/api/users/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));

            verify(userService).authenticate("nur", "123");
        }

        @Test
        @DisplayName("POST /api/users/login -> 401 when credentials wrong")
        void login_unauthorized() throws Exception {
            LoginRequest req = new LoginRequest();
            req.setUsername("nur");
            req.setPassword("wrong");

            when(userService.authenticate("nur", "wrong"))
                    .thenReturn(Optional.empty());

            mockMvc.perform(post("/api/users/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isUnauthorized())
                    .andExpect(content().string("Қате логин немесе құпия сөз"));

            verify(userService).authenticate("nur", "wrong");
        }

        @Test
        @DisplayName("POST /api/users/login -> 500 when exception")
        void login_serverError() throws Exception {
            LoginRequest req = new LoginRequest();
            req.setUsername("nur");
            req.setPassword("123");

            when(userService.authenticate(anyString(), anyString()))
                    .thenThrow(new RuntimeException("Auth service down"));

            mockMvc.perform(post("/api/users/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isInternalServerError())
                    .andExpect(content().string(org.hamcrest.Matchers.containsString("Сервер қатесі:")));

            verify(userService).authenticate("nur", "123");
        }
    }

    @Nested
    class UpdateUserAndProfile {

        @Test
        @DisplayName("PUT /api/users/{id} -> 200 when updated")
        void updateUser_ok() throws Exception {
            User details = user("x", "updated", true);
            User updated = user("1", "updated", true);

            when(userService.updateUser(eq("1"), any(User.class))).thenReturn(updated);

            mockMvc.perform(put("/api/users/1")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(details)))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));

            verify(userService).updateUser(eq("1"), any(User.class));
        }

        @Test
        @DisplayName("PUT /api/users/{id} -> 404 when not found")
        void updateUser_notFound() throws Exception {
            User details = user("x", "updated", true);

            when(userService.updateUser(eq("404"), any(User.class)))
                    .thenThrow(new RuntimeException("Not found"));

            mockMvc.perform(put("/api/users/404")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(details)))
                    .andExpect(status().isNotFound());

            verify(userService).updateUser(eq("404"), any(User.class));
        }

        @Test
        @DisplayName("PUT /api/users/{id}/profile -> 200 when updated")
        void updateProfile_ok() throws Exception {
            User details = user("x", "profile", true);
            User updated = user("1", "profile", true);

            when(userService.updateProfile(eq("1"), any(User.class))).thenReturn(updated);

            mockMvc.perform(put("/api/users/1/profile")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(details)))
                    .andExpect(status().isOk())
                    .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));

            verify(userService).updateProfile(eq("1"), any(User.class));
        }

        @Test
        @DisplayName("PUT /api/users/{id}/profile -> 404 when not found")
        void updateProfile_notFound() throws Exception {
            User details = user("x", "profile", true);

            when(userService.updateProfile(eq("404"), any(User.class)))
                    .thenThrow(new RuntimeException("Not found"));

            mockMvc.perform(put("/api/users/404/profile")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(details)))
                    .andExpect(status().isNotFound());

            verify(userService).updateProfile(eq("404"), any(User.class));
        }
    }

    @Nested
    class UpdateCollections {

        @Test
        @DisplayName("PUT /api/users/{id}/projects -> 200")
        void updateProjects_ok() throws Exception {
            List<Project> projects = List.of(new Project(), new Project());
            when(userService.updateProjects(eq("1"), anyList())).thenReturn(user("1", "nur", true));

            mockMvc.perform(put("/api/users/1/projects")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(projects)))
                    .andExpect(status().isOk());

            verify(userService).updateProjects(eq("1"), anyList());
        }

        @Test
        @DisplayName("PUT /api/users/{id}/achievements -> 200")
        void updateAchievements_ok() throws Exception {
            List<Achievement> achievements = List.of(new Achievement());
            when(userService.updateAchievements(eq("1"), anyList())).thenReturn(user("1", "nur", true));

            mockMvc.perform(put("/api/users/1/achievements")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(achievements)))
                    .andExpect(status().isOk());

            verify(userService).updateAchievements(eq("1"), anyList());
        }

        @Test
        @DisplayName("PUT /api/users/{id}/certificates -> 200")
        void updateCertificates_ok() throws Exception {
            List<Certificate> certificates = List.of(new Certificate(), new Certificate());
            when(userService.updateCertificates(eq("1"), anyList())).thenReturn(user("1", "nur", true));

            mockMvc.perform(put("/api/users/1/certificates")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(certificates)))
                    .andExpect(status().isOk());

            verify(userService).updateCertificates(eq("1"), anyList());
        }
    }

    @Nested
    class DeleteUser {

        @Test
        @DisplayName("DELETE /api/users/{id} -> 200 when exists")
        void deleteUser_ok() throws Exception {
            when(userRepository.existsById("1")).thenReturn(true);

            mockMvc.perform(delete("/api/users/1"))
                    .andExpect(status().isOk())
                    .andExpect(content().string("Пайдаланушы сәтті жойылды"));

            verify(userRepository).existsById("1");
            verify(userRepository).deleteById("1");
        }

        @Test
        @DisplayName("DELETE /api/users/{id} -> 404 when not exists")
        void deleteUser_notFound() throws Exception {
            when(userRepository.existsById("404")).thenReturn(false);

            mockMvc.perform(delete("/api/users/404"))
                    .andExpect(status().isNotFound());

            verify(userRepository).existsById("404");
            verify(userRepository, never()).deleteById(anyString());
        }

        @Test
        @DisplayName("DELETE /api/users/{id} -> 500 on exception")
        void deleteUser_serverError() throws Exception {
            when(userRepository.existsById("1")).thenReturn(true);
            doThrow(new RuntimeException("DB error")).when(userRepository).deleteById("1");

            mockMvc.perform(delete("/api/users/1"))
                    .andExpect(status().isInternalServerError())
                    .andExpect(content().string(org.hamcrest.Matchers.containsString("Жою қатесі:")));

            verify(userRepository).existsById("1");
            verify(userRepository).deleteById("1");
        }
    }
}
