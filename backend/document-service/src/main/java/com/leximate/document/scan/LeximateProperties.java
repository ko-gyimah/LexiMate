package com.leximate.document.scan;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "leximate")
public class LeximateProperties {

    private int freeScansPerMonth;

    public int getFreeScansPerMonth() {
        return freeScansPerMonth;
    }

    public void setFreeScansPerMonth(int freeScansPerMonth) {
        this.freeScansPerMonth = freeScansPerMonth;
    }
}
