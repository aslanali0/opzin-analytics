package com.opzin.analytics_backend.config;

import org.flywaydb.core.Flyway;
import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.util.Arrays;

// Spring Boot 4.0 has no Flyway autoconfiguration — migrations and ordering must be explicit.
@Configuration
public class FlywayConfig {

    @Bean
    public Flyway flyway(DataSource dataSource) {
        Flyway flyway = Flyway.configure()
                .dataSource(dataSource)
                .locations("classpath:db/migration")
                .baselineOnMigrate(true)
                .baselineVersion("0")
                .load();
        flyway.migrate();
        return flyway;
    }

    @Bean
    public static BeanFactoryPostProcessor flywayEntityManagerDependency() {
        return beanFactory -> {
            if (beanFactory.containsBeanDefinition("entityManagerFactory")) {
                var bd = beanFactory.getBeanDefinition("entityManagerFactory");
                String[] existing = bd.getDependsOn();
                String[] updated;
                if (existing == null) {
                    updated = new String[]{"flyway"};
                } else {
                    updated = Arrays.copyOf(existing, existing.length + 1);
                    updated[existing.length] = "flyway";
                }
                bd.setDependsOn(updated);
            }
        };
    }
}
