package cn.zhyinfo.util;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * 从安全上下文解析当前登录用户展示名（优先 UserDetails#username）。
 */
public final class LoginUserUtil {

    private LoginUserUtil() {}

    public static String getUsername() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !auth.isAuthenticated()) {
                return "";
            }
            Object principal = auth.getPrincipal();
            if (principal instanceof UserDetails ud) {
                return ud.getUsername() == null ? "" : ud.getUsername();
            }
            if (principal instanceof String s && !"anonymousUser".equalsIgnoreCase(s)) {
                return s;
            }
        } catch (Exception ignored) {
            // 无安全上下文或非 Spring Security 主体
        }
        return "";
    }
}
