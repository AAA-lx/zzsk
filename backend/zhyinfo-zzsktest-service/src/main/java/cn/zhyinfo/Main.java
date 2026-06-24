package cn.zhyinfo;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.Environment;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.net.InetAddress;

@SpringBootApplication(scanBasePackages = {"cn.zhyinfo"})
@MapperScan("cn.zhyinfo.mapper")
@EnableDiscoveryClient
@EnableFeignClients(basePackages = {"cn.zhyinfo"})
@EnableScheduling
public class Main {
    public static void main(String[] args) {
        ConfigurableApplicationContext context = SpringApplication.run(Main.class, args);
        Environment env = context.getEnvironment();
        String port = env.getProperty("server.port", "8080");
        String desc = env.getProperty("spring.application.description", "Application");
        String contextPath = env.getProperty("server.servlet.context-path", "");
        String appName = env.getProperty("spring.application.name", "Application");
        System.out.println("\n" +
                "┌─────────────────────────────────────────────────────────────────────────────────────────────────────┐\n" +
                "│                                                                                             \n" +
                "│  🚀 Application '" + appName + "'                                                           \n" +
                "│  📝 Description: " + desc + "                                                               \n" +
                "│                                                                                             \n" +
                "│  📍 Local URL:     http://localhost:" + port + contextPath + "                              \n" +
                "│  🌐 External URL:   http://" + getLocalHostAddress() + ":" + port + contextPath + "         \n" +
                "│                                                                                             \n" +
                "│  👍 Ready to serve! 🚀 Running successfully!                                                \n" +
                "│                                                                                              \n" +
                "└─────────────────────────────────────────────────────────────────────────────────────────────────────┘");
    }
    private static String getLocalHostAddress() {
        try {
            return InetAddress.getLocalHost().getHostAddress();
        } catch (Exception e) {
            return "127.0.0.1";
        }
    }
}