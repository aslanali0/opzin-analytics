package com.opzin.analytics_backend.service.security;

import com.opzin.analytics_backend.model.RefreshToken;
import com.opzin.analytics_backend.repository.RefreshTokenRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @InjectMocks
    private RefreshTokenService refreshTokenService;

    @BeforeEach
    void setUp() {
        // default refreshExpirationMs is 604800000 (7 days) via @Value default
        // set via reflection since @Value is not processed in unit tests
        try {
            var field = RefreshTokenService.class.getDeclaredField("refreshExpirationMs");
            field.setAccessible(true);
            field.set(refreshTokenService, 604800000L);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Test
    void create_deletesOldTokensThenSavesNew() {
        ArgumentCaptor<RefreshToken> captor = ArgumentCaptor.forClass(RefreshToken.class);
        when(refreshTokenRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        RefreshToken result = refreshTokenService.create("alice");

        verify(refreshTokenRepository).deleteByUsername("alice");
        verify(refreshTokenRepository).save(captor.capture());

        RefreshToken saved = captor.getValue();
        assertThat(saved.getUsername()).isEqualTo("alice");
        assertThat(saved.getToken()).isNotBlank();
        assertThat(saved.getExpiryDate()).isAfter(Instant.now());
        assertThat(result.getToken()).isEqualTo(saved.getToken());
    }

    @Test
    void create_generatesUniqueTokensForSameUser() {
        when(refreshTokenRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        RefreshToken t1 = refreshTokenService.create("alice");
        RefreshToken t2 = refreshTokenService.create("alice");

        assertThat(t1.getToken()).isNotEqualTo(t2.getToken());
    }

    @Test
    void verifyExpiry_returnsTokenWhenValid() {
        RefreshToken token = RefreshToken.builder()
                .username("alice")
                .token("some-uuid")
                .expiryDate(Instant.now().plusSeconds(3600))
                .build();

        RefreshToken result = refreshTokenService.verifyExpiry(token);
        assertThat(result).isSameAs(token);
    }

    @Test
    void verifyExpiry_throwsAndDeletesWhenExpired() {
        RefreshToken token = RefreshToken.builder()
                .username("alice")
                .token("old-uuid")
                .expiryDate(Instant.now().minusSeconds(1))
                .build();

        assertThatThrownBy(() -> refreshTokenService.verifyExpiry(token))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("expired");

        verify(refreshTokenRepository).delete(token);
    }

    @Test
    void findByToken_delegatesToRepository() {
        RefreshToken token = RefreshToken.builder().token("abc").build();
        when(refreshTokenRepository.findByToken("abc")).thenReturn(Optional.of(token));

        Optional<RefreshToken> result = refreshTokenService.findByToken("abc");

        assertThat(result).contains(token);
    }

    @Test
    void findByToken_returnsEmptyWhenNotFound() {
        when(refreshTokenRepository.findByToken("missing")).thenReturn(Optional.empty());

        assertThat(refreshTokenService.findByToken("missing")).isEmpty();
    }

    @Test
    void deleteByUsername_delegatesToRepository() {
        refreshTokenService.deleteByUsername("alice");
        verify(refreshTokenRepository).deleteByUsername("alice");
    }
}
