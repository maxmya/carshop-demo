package com.carshop.ecommerce.dto;

public class CategoryDto {
    private Long id;
    private String name;
    private String nameAr;
    private String description;
    private String icon;
    private Boolean isActive;

    public CategoryDto() {}

    public CategoryDto(Long id, String name, String nameAr, String description, String icon, Boolean isActive) {
        this.id = id;
        this.name = name;
        this.nameAr = nameAr;
        this.description = description;
        this.icon = icon;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getNameAr() { return nameAr; }
    public void setNameAr(String nameAr) { this.nameAr = nameAr; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
